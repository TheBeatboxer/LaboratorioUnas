import Foundation
import Vision
import AppKit

struct Job: Decodable {
    let file: String
    let page: Int
    let png: String
    let text_file: String
}

let root = "/Users/efertello/Documents/Default Project"
let jobsURL = URL(fileURLWithPath: root + "/.analysis/ocr/jobs.json")
let data = try Data(contentsOf: jobsURL)
let jobs = try JSONDecoder().decode([Job].self, from: data)

var grouped: [String: [(Int, String)]] = [:]

for job in jobs {
    guard let image = NSImage(contentsOfFile: job.png),
          let cg = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
        FileHandle.standardError.write("No se pudo abrir \(job.png)\n".data(using: .utf8)!)
        continue
    }

    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.recognitionLanguages = ["es-ES", "en-US"]
    request.usesLanguageCorrection = true

    let handler = VNImageRequestHandler(cgImage: cg, options: [:])
    do {
        try handler.perform([request])
    } catch {
        FileHandle.standardError.write("OCR falló \(job.png): \(error)\n".data(using: .utf8)!)
        continue
    }

    let lines = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }
    grouped[job.text_file, default: []].append((job.page, lines.joined(separator: "\n")))
    print("OK \(job.file) pág \(job.page) (\(lines.count) líneas)")
}

for (textFile, pages) in grouped {
    let url = URL(fileURLWithPath: root + "/" + textFile)
    var content = "\n\n########## TEXTO OCR (páginas escaneadas) ##########\n"
    for (page, text) in pages.sorted(by: { $0.0 < $1.0 }) {
        content += "\n===== PÁGINA \(page) [OCR] =====\n\(text)\n"
    }
    if let handle = try? FileHandle(forWritingTo: url) {
        handle.seekToEndOfFile()
        handle.write(content.data(using: .utf8)!)
        handle.closeFile()
    } else {
        try? content.write(to: url, atomically: true, encoding: .utf8)
    }
}

print("Documentos con OCR: \(grouped.count)")
