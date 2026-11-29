// Word timings for a voiceover, via macOS's on-device speech recognition (SpeechAnalyzer; macOS 26+).
//
// Usage: swift tools/shorts/transcribe.swift <audio file>   (copied from is_this_ai_ok/src)
// Prints one word per line: "<start> <duration> <word>", in seconds on the file's own timeline.
// Durations run up to the next word, so pauses come from silencedetect, not from here.
// If the SDK is newer than the Swift compiler, point SDKROOT at an older SDK, e.g.
//   SDKROOT=/Library/Developer/CommandLineTools/SDKs/MacOSX26.5.sdk swift tools/shorts/transcribe.swift <file>
import AVFoundation
import Foundation
import Speech

func fail(_ msg: String) -> Never {
  FileHandle.standardError.write((msg + "\n").data(using: .utf8)!)
  exit(1)
}

guard CommandLine.arguments.count == 2 else { fail("usage: swift tools/shorts/transcribe.swift <audio file>") }
let url = URL(fileURLWithPath: CommandLine.arguments[1])

let transcriber = SpeechTranscriber(locale: Locale(identifier: "en-US"), transcriptionOptions: [],
                                    reportingOptions: [], attributeOptions: [.audioTimeRange])
do {
  if let install = try await AssetInventory.assetInstallationRequest(supporting: [transcriber]) {
    FileHandle.standardError.write("installing the en-US speech model...\n".data(using: .utf8)!)
    try await install.downloadAndInstall()
  }
  let analyzer = SpeechAnalyzer(modules: [transcriber])
  let file = try AVAudioFile(forReading: url)
  let collect = Task {
    var words: [(Double, Double, String)] = []
    for try await result in transcriber.results {
      for run in result.text.runs {
        guard let range = run.audioTimeRange else { continue }
        let word = String(result.text[run.range].characters).trimmingCharacters(in: .whitespaces)
        if !word.isEmpty { words.append((range.start.seconds, range.duration.seconds, word)) }
      }
    }
    return words
  }
  try await analyzer.start(inputAudioFile: file, finishAfterFile: true)
  for (start, dur, word) in try await collect.value {
    print(String(format: "%6.2f %5.2f %@", start, dur, word))
  }
} catch {
  fail("transcription failed: \(error)")
}
