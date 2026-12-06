// Find overhead health bars in raw 1920x1080 rgb24 frames on stdin.
//   ffmpeg ... -vf fps=F -f rawvideo -pix_fmt rgb24 - | bars <fps> <start>
// stdout, per frame: "<t>\t-" if nothing, else one "<t>\t<x>\t<y>\t<w>\t<h>\t<r>,<g>,<b>\t<hue>\t<below>"
// line per bar. A bar is a thin solid strip (3-10 px tall, 30-170 px wide) of one saturated colour
// that isn't green or blue (our teammates' bars are green for a pre-made squad, blue for random
// teammates; the HUD's accents are blue). <below> is the
// share of same-coloured pixels in the 16 rows under it: an enemy's name sits there in its colour.
// Compiled on first use by enemy-appears.py (swiftc -O bars.swift -o <cache>/bars).
import Foundation

let W = 1920, H = 1080
let fps = Double(CommandLine.arguments[1])!
let start = Double(CommandLine.arguments[2])!

@inline(__always) func hueOf(_ r: Int, _ g: Int, _ b: Int) -> Int {  // -1 = not a bar colour
  let mx = max(r, max(g, b)), mn = min(r, min(g, b))
  if mx < 140 || (mx - mn) * 100 < mx * 55 { return -1 }
  let d = Double(mx - mn)
  var h: Double
  if mx == r { h = 60 * (Double(g - b) / d) } else if mx == g { h = 60 * (Double(b - r) / d) + 120 } else {
    h = 60 * (Double(r - g) / d) + 240
  }
  if h < 0 { h += 360 }
  if h >= 70 && h <= 260 { return -1 }  // green, cyan, blue: teammates and HUD
  return Int(h)
}

@inline(__always) func hueClose(_ a: Int, _ b: Int) -> Bool {
  let d = abs(a - b)
  return min(d, 360 - d) <= 25
}

struct Run { var y: Int; var x0: Int; var x1: Int; var hue: Int; var r: Int; var g: Int; var b: Int }

let frameSize = W * H * 3
var buf = [UInt8](repeating: 0, count: frameSize)
var hue = [Int16](repeating: -1, count: W * H)
var idx = 0
let out = FileHandle.standardOutput

func readFrame() -> Bool {
  var got = 0
  while got < frameSize {
    let n = buf.withUnsafeMutableBytes { p in read(0, p.baseAddress! + got, frameSize - got) }
    if n <= 0 { return false }
    got += n
  }
  return true
}

while readFrame() {
  let t = start + Double(idx) / fps
  idx += 1
  for i in 0..<(W * H) {
    hue[i] = Int16(hueOf(Int(buf[i * 3]), Int(buf[i * 3 + 1]), Int(buf[i * 3 + 2])))
  }
  // Horizontal runs of one colour (gaps up to 2 px), at least 30 px long.
  var runs: [Run] = []
  for y in 0..<H {
    var x = 0
    while x < W {
      let h0 = Int(hue[y * W + x])
      if h0 < 0 { x += 1; continue }
      var x1 = x, gap = 0, sr = 0, sg = 0, sb = 0, n = 0
      var j = x
      while j < W {
        let h = Int(hue[y * W + j])
        if h >= 0 && hueClose(h, h0) {
          x1 = j; gap = 0; n += 1
          sr += Int(buf[(y * W + j) * 3]); sg += Int(buf[(y * W + j) * 3 + 1]); sb += Int(buf[(y * W + j) * 3 + 2])
        } else {
          gap += 1
          if gap > 2 { break }
        }
        j += 1
      }
      if x1 - x + 1 >= 30 && n * 10 >= (x1 - x + 1) * 9 {
        runs.append(Run(y: y, x0: x, x1: x1, hue: h0, r: sr / n, g: sg / n, b: sb / n))
      }
      x = max(x1 + 1, x + 1)
    }
  }
  // Stack runs in consecutive rows that overlap into strips; keep the thin ones.
  var used = [Bool](repeating: false, count: runs.count)
  var lines: [String] = []
  var byRow: [Int: [Int]] = [:]
  for (i, r) in runs.enumerated() { byRow[r.y, default: []].append(i) }
  for i in 0..<runs.count where !used[i] {
    used[i] = true
    var top = runs[i], members = [i]
    var cur = runs[i]
    var x0 = cur.x0, x1 = cur.x1
    while let cand = byRow[cur.y + 1]?.first(where: { j in
      !used[j] && hueClose(runs[j].hue, top.hue) && min(runs[j].x1, cur.x1) - max(runs[j].x0, cur.x0) > (cur.x1 - cur.x0) * 6 / 10
    }) {
      used[cand] = true; members.append(cand); cur = runs[cand]
      x0 = min(x0, cur.x0); x1 = max(x1, cur.x1)
    }
    let h = members.count, w = x1 - x0 + 1
    if h < 3 || h > 10 || w < 30 || w > 170 { continue }
    // Thin: the rows 2 px above and below are mostly not this colour.
    func share(_ y: Int) -> Double {
      if y < 0 || y >= H { return 0 }
      var c = 0
      for x in x0...x1 { let hh = Int(hue[y * W + x]); if hh >= 0 && hueClose(hh, top.hue) { c += 1 } }
      return Double(c) / Double(w)
    }
    let yTop = top.y, yBot = cur.y
    if share(yTop - 2) > 0.3 || share(yBot + 2) > 0.3 { continue }
    var below = 0.0
    for y in (yBot + 3)...(yBot + 18) { below += share(y) }
    below /= 16
    var r = 0, g = 0, b = 0
    for m in members { r += runs[m].r; g += runs[m].g; b += runs[m].b }
    top = runs[members[h / 2]]
    lines.append(String(format: "%.2f\t%d\t%d\t%d\t%d\t%d,%d,%d\t%d\t%.3f", t, x0, yTop, w, h, r / h, g / h, b / h, top.hue, below))
  }
  let s = (lines.isEmpty ? [String(format: "%.2f\t-", t)] : lines).joined(separator: "\n") + "\n"
  out.write(s.data(using: .utf8)!)
}
