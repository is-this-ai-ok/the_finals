// Cuts the foreground subjects out of an image with Vision (the "lift subject" model).
//   swift tools/shorts/lift.swift <in.png> <out prefix>
// Writes <out prefix>_<n>.png per subject (cropped to it, transparent around it) and
// prints "<n> <x> <y> <w> <h>": its box in the input's pixels, top-left origin.
import AppKit
import CoreImage
import Vision

let args = CommandLine.arguments
guard args.count == 3 else { fatalError("usage: swift lift.swift <in.png> <out prefix>") }
guard let image = CIImage(contentsOf: URL(fileURLWithPath: args[1])) else { fatalError("can't read \(args[1])") }
let request = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(ciImage: image)
try handler.perform([request])
guard let result = request.results?.first else { fatalError("no subject found") }

// The instance mask labels every pixel with its subject (0 = background).
let mask = result.instanceMask
CVPixelBufferLockBaseAddress(mask, .readOnly)
let mw = CVPixelBufferGetWidth(mask), mh = CVPixelBufferGetHeight(mask)
let row = CVPixelBufferGetBytesPerRow(mask)
let base = CVPixelBufferGetBaseAddress(mask)!.assumingMemoryBound(to: UInt8.self)
var boxes: [Int: (Int, Int, Int, Int)] = [:]
for y in 0..<mh {
  for x in 0..<mw {
    let label = Int(base[y * row + x])
    if label == 0 { continue }
    let b = boxes[label] ?? (x, y, x, y)
    boxes[label] = (min(b.0, x), min(b.1, y), max(b.2, x), max(b.3, y))
  }
}
CVPixelBufferUnlockBaseAddress(mask, .readOnly)
let sx = image.extent.width / CGFloat(mw), sy = image.extent.height / CGFloat(mh)

let context = CIContext()
for n in result.allInstances.sorted() {
  let buffer = try result.generateMaskedImage(ofInstances: [n], from: handler, croppedToInstancesExtent: true)
  try context.writePNGRepresentation(of: CIImage(cvPixelBuffer: buffer), to: URL(fileURLWithPath: "\(args[2])_\(n).png"),
                                     format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
  if let b = boxes[n] {
    print(n, Int(CGFloat(b.0) * sx), Int(CGFloat(b.1) * sy), Int(CGFloat(b.2 - b.0 + 1) * sx), Int(CGFloat(b.3 - b.1 + 1) * sy))
  }
}
