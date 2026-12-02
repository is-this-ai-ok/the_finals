// Recognise on-screen text in every .jpg/.png in a folder with macOS Vision.
//   ocr <dir>  ->  stdout: "<file>\t<x>\t<y>\t<w>\t<h>\t<text>" per text box, sorted by file.
// Coordinates are fractions of the frame, y measured from the top.
// Compiled on first use by ocr-scan.py (swiftc -O ocr.swift -o <cache>/ocr).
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
  let req = VNRecognizeTextRequest()
  req.recognitionLevel = .accurate
  req.usesLanguageCorrection = false
  try? VNImageRequestHandler(cgImage: cg, options: [:]).perform([req])
  var s = ""
  for o in req.results ?? [] {
    guard let c = o.topCandidates(1).first else { continue }
    let b = o.boundingBox
    let text = c.string.replacingOccurrences(of: "\t", with: " ")
    s += String(format: "%@\t%.3f\t%.3f\t%.3f\t%.3f\t%@\n", f, b.minX, 1 - b.maxY, b.width, b.height, text)
  }
  lock.lock()
  lines[i] = s
  lock.unlock()
}
print(lines.joined(), terminator: "")
