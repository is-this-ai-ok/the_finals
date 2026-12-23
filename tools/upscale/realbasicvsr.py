# /// script
# requires-python = ">=3.10,<3.13"
# dependencies = ["torch", "numpy"]
# ///
"""RealBasicVSR (Chan et al. 2022) on a video, in plain PyTorch on the Mac GPU (mps).

The network is rebuilt from mmedit's RealBasicVSRNet / BasicVSRNet / SPyNet so the
official weights (RealBasicVSR_x4.pth, ~/.cache/realbasicvsr/) load without mmcv/mmedit.
It cleans each frame, propagates features both ways in time along SPyNet flow, and
upscales ×4. Frames go in at `--in-scale` of the source (0.5: 1080p → 540p in → 2160p out)
and come out resized to `--out` (default the source size), so the result drops in
for the source.

  uv run tools/upscale/realbasicvsr.py in.mp4 out.mp4 [--in-scale 0.5] [--chunk 24]
"""
import argparse
import json
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

WEIGHTS = Path.home() / '.cache/realbasicvsr/RealBasicVSR_x4.pth'


def flow_warp(x, flow, padding_mode='zeros'):
    n, _, h, w = x.shape
    gy, gx = torch.meshgrid(torch.arange(h, device=x.device), torch.arange(w, device=x.device), indexing='ij')
    grid = torch.stack((gx, gy), 2).to(x.dtype) + flow
    gx = 2.0 * grid[..., 0] / max(w - 1, 1) - 1.0
    gy = 2.0 * grid[..., 1] / max(h - 1, 1) - 1.0
    return F.grid_sample(x, torch.stack((gx, gy), 3), mode='bilinear', padding_mode=padding_mode, align_corners=True)


class ResBlock(nn.Module):
    def __init__(self, c):
        super().__init__()
        self.conv1 = nn.Conv2d(c, c, 3, 1, 1)
        self.conv2 = nn.Conv2d(c, c, 3, 1, 1)

    def forward(self, x):
        return x + self.conv2(F.relu(self.conv1(x)))


class ResBlocksWithInputConv(nn.Module):
    def __init__(self, cin, c, n):
        super().__init__()
        self.main = nn.Sequential(nn.Conv2d(cin, c, 3, 1, 1), nn.LeakyReLU(0.1), nn.Sequential(*[ResBlock(c) for _ in range(n)]))

    def forward(self, x):
        return self.main(x)


class ConvModule(nn.Module):
    def __init__(self, cin, cout, relu=True):
        super().__init__()
        self.conv = nn.Conv2d(cin, cout, 7, 1, 3)
        self.relu = relu

    def forward(self, x):
        x = self.conv(x)
        return F.relu(x) if self.relu else x


class SPyNetBasicModule(nn.Module):
    def __init__(self):
        super().__init__()
        self.basic_module = nn.Sequential(ConvModule(8, 32), ConvModule(32, 64), ConvModule(64, 32), ConvModule(32, 16), ConvModule(16, 2, relu=False))

    def forward(self, x):
        return self.basic_module(x)


class SPyNet(nn.Module):
    def __init__(self):
        super().__init__()
        self.basic_module = nn.ModuleList([SPyNetBasicModule() for _ in range(6)])
        self.register_buffer('mean', torch.tensor([0.485, 0.456, 0.406]).view(1, 3, 1, 1))
        self.register_buffer('std', torch.tensor([0.229, 0.224, 0.225]).view(1, 3, 1, 1))

    def compute_flow(self, ref, supp):
        n, _, h, w = ref.shape
        ref, supp = [(ref - self.mean) / self.std], [(supp - self.mean) / self.std]
        for _ in range(5):
            ref.append(F.avg_pool2d(ref[-1], 2, 2, count_include_pad=False))
            supp.append(F.avg_pool2d(supp[-1], 2, 2, count_include_pad=False))
        ref, supp = ref[::-1], supp[::-1]
        flow = ref[0].new_zeros(n, 2, h // 32, w // 32)
        for lv in range(len(ref)):
            up = flow if lv == 0 else F.interpolate(flow, scale_factor=2, mode='bilinear', align_corners=True) * 2.0
            flow = up + self.basic_module[lv](torch.cat([ref[lv], flow_warp(supp[lv], up.permute(0, 2, 3, 1), 'border'), up], 1))
        return flow

    def forward(self, ref, supp):
        h, w = ref.shape[2:]
        hu, wu = -(-h // 32) * 32, -(-w // 32) * 32
        ref = F.interpolate(ref, size=(hu, wu), mode='bilinear', align_corners=False)
        supp = F.interpolate(supp, size=(hu, wu), mode='bilinear', align_corners=False)
        flow = F.interpolate(self.compute_flow(ref, supp), size=(h, w), mode='bilinear', align_corners=False)
        flow[:, 0] *= w / wu
        flow[:, 1] *= h / hu
        return flow


class PixelShufflePack(nn.Module):
    def __init__(self, cin, cout):
        super().__init__()
        self.upsample_conv = nn.Conv2d(cin, cout * 4, 3, 1, 1)

    def forward(self, x):
        return F.pixel_shuffle(self.upsample_conv(x), 2)


class BasicVSRNet(nn.Module):
    def __init__(self, c=64, n=20):
        super().__init__()
        self.c = c
        self.spynet = SPyNet()
        self.backward_resblocks = ResBlocksWithInputConv(c + 3, c, n)
        self.forward_resblocks = ResBlocksWithInputConv(c + 3, c, n)
        self.fusion = nn.Conv2d(c * 2, c, 1)
        self.upsample1 = PixelShufflePack(c, c)
        self.upsample2 = PixelShufflePack(c, 64)
        self.conv_hr = nn.Conv2d(64, 64, 3, 1, 1)
        self.conv_last = nn.Conv2d(64, 3, 3, 1, 1)

    def forward(self, lrs, emit):
        """lrs (t, 3, h, w); calls emit(i, out) with each ×4 frame (1, 3, 4h, 4w) in order."""
        t = lrs.shape[0]
        fb = self.spynet(lrs[:-1], lrs[1:])  # flow i → i+1, warps i+1's features to i
        ff = self.spynet(lrs[1:], lrs[:-1])
        back = [None] * t
        feat = lrs.new_zeros(1, self.c, *lrs.shape[2:])
        for i in range(t - 1, -1, -1):
            if i < t - 1:
                feat = flow_warp(feat, fb[i:i + 1].permute(0, 2, 3, 1))
            feat = self.backward_resblocks(torch.cat([lrs[i:i + 1], feat], 1))
            back[i] = feat
        feat = torch.zeros_like(feat)
        for i in range(t):
            lr = lrs[i:i + 1]
            if i > 0:
                feat = flow_warp(feat, ff[i - 1:i].permute(0, 2, 3, 1))
            feat = self.forward_resblocks(torch.cat([lr, feat], 1))
            out = F.leaky_relu(self.fusion(torch.cat([back[i], feat], 1)), 0.1)
            back[i] = None
            out = F.leaky_relu(self.upsample1(out), 0.1)
            out = F.leaky_relu(self.upsample2(out), 0.1)
            out = F.leaky_relu(self.conv_hr(out), 0.1)
            out = self.conv_last(out) + F.interpolate(lr, scale_factor=4, mode='bilinear', align_corners=False)
            emit(i, out)


class RealBasicVSRNet(nn.Module):
    def __init__(self):
        super().__init__()
        self.image_cleaning = nn.Sequential(ResBlocksWithInputConv(3, 64, 20), nn.Conv2d(64, 3, 3, 1, 1))
        self.basicvsr = BasicVSRNet()

    def forward(self, lrs, emit):
        # dynamic_refine_thres 255 in the released model: one cleaning pass
        lrs = lrs + torch.cat([self.image_cleaning(lrs[i:i + 4]) for i in range(0, len(lrs), 4)])
        self.basicvsr(lrs, emit)


def load(device):
    sd = torch.load(WEIGHTS, map_location='cpu', weights_only=False)['state_dict']
    net = RealBasicVSRNet()
    net.load_state_dict({k[len('generator.'):]: v for k, v in sd.items() if k.startswith('generator.')})
    return net.eval().to(device)


def probe(f):
    s = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                                            'stream=width,height,r_frame_rate', '-of', 'json', str(f)]))['streams'][0]
    return s['width'], s['height'], s['r_frame_rate']


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src')
    ap.add_argument('dst')
    ap.add_argument('--in-scale', type=float, default=0.5, help='source size fed to the ×4 model')
    ap.add_argument('--out', help='WxH of the result (default: the source size)')
    ap.add_argument('--chunk', type=int, default=24, help='frames per pass')
    ap.add_argument('--overlap', type=int, default=4, help='context frames on each side of a pass')
    ap.add_argument('--crf', type=int, default=12)
    a = ap.parse_args()

    dev = 'mps' if torch.backends.mps.is_available() else 'cpu'
    net = load(dev)
    W, H, rate = probe(a.src)
    iw, ih = round(W * a.in_scale / 2) * 2, round(H * a.in_scale / 2) * 2
    ow, oh = map(int, a.out.split('x')) if a.out else (W, H)
    reader = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', a.src, '-vf', f'scale={iw}:{ih}:flags=area', '-f', 'rawvideo',
                               '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    writer = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{iw * 4}x{ih * 4}',
                               '-r', rate, '-i', '-', '-i', a.src, '-map', '0:v', '-map', '1:a?', '-c:a', 'copy',
                               '-vf', f'scale={ow}:{oh}:flags=lanczos', '-c:v', 'libx264', '-preset', 'medium',
                               '-crf', str(a.crf), '-pix_fmt', 'yuv420p', a.dst], stdin=subprocess.PIPE)
    fsize = iw * ih * 3

    def frames():
        while True:
            b = reader.stdout.read(fsize)
            if len(b) < fsize:
                return
            yield torch.from_numpy(np.frombuffer(b, np.uint8).reshape(ih, iw, 3).copy()).permute(2, 0, 1)

    buf, done, start, t0 = [], 0, 0, time.time()
    src = frames()
    eof = False
    with torch.no_grad():
        while True:
            # buf holds frames from index `start`; a pass outputs [done, done + chunk) using
            # up to `overlap` frames either side as temporal context
            while not eof and len(buf) + start < done + a.chunk + a.overlap:
                f = next(src, None)
                if f is None:
                    eof = True
                else:
                    buf.append(f)
            end = min(done + a.chunk, start + len(buf))
            if end <= done:
                break
            lo, hi = max(start, done - a.overlap), min(start + len(buf), end + a.overlap)
            lrs = torch.stack(buf[lo - start:hi - start]).to(dev).float() / 255.0

            def emit(i, out):
                k = lo + i
                if done <= k < end:
                    img = (out[0].clamp(0, 1) * 255.0).round().byte().permute(1, 2, 0).cpu().numpy()
                    writer.stdin.write(img.tobytes())

            net(lrs, emit)
            done = end
            drop = max(0, done - a.overlap - start)
            buf, start = buf[drop:], start + drop
            el = time.time() - t0
            print(f'{done} frames, {done / el:.2f} fps', file=sys.stderr, flush=True)
    writer.stdin.close()
    writer.wait()
    reader.wait()


if __name__ == '__main__':
    main()
