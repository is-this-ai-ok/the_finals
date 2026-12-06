// Vision feature prints for images, to compare scenes (where was this frame taken?).
//   fprint <dir>  ->  stdout: "<file>\t<f1>,<f2>,..." per .jpg/.png in dir (sorted)
// The vectors are VNFeaturePrintObservation's floats; compare them with Euclidean distance (what
// VNFeaturePrintObservation.computeDistance does). Compiled on first use by station.py.
import AppKit
import Foundation
import Vision

let dir = CommandLine.arguments[1]
let files = try! FileManager.default.contentsOfDirectory(atPath: dir)
  .filter { $0.hasSuffix(".jpg") || $0.hasSuffix(".png") }.sorted()
var lines = [String](repeating: "", count: files.count)
let lock = NSLock()
DispatchQueue.concurrentPerform(iterations: files.count) { i in
  let f = files[i]
  guard let img = NSImage(contentsOfFile: dir + "/" + f),
    let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil)
  else { return }
  let req = VNGenerateImageFeaturePrintRequest()
  let h = VNImageRequestHandler(cgImage: cg, options: [:])
  guard (try? h.perform([req])) != nil, let o = req.results?.first as? VNFeaturePrintObservation else { return }
  var v = [Float](repeating: 0, count: o.elementCount)
  o.data.withUnsafeBytes { p in
    if o.elementType == .float {
      for k in 0..<o.elementCount { v[k] = p.load(fromByteOffset: k * 4, as: Float.self) }
    } else {
      for k in 0..<o.elementCount { v[k] = Float(p.load(fromByteOffset: k * 8, as: Double.self)) }
    }
  }
  let s = f + "\t" + v.map { String(format: "%.4f", $0) }.joined(separator: ",")
  lock.lock(); lines[i] = s; lock.unlock()
}
for l in lines where !l.isEmpty { print(l) }
