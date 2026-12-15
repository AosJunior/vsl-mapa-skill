// Acha os rostos de cada quadro com o Vision da Apple e grava dados/rostos-brutos.json.
// Uso: swift ferramentas/rostos.swift fundo/540 dados/rostos-brutos.json [passo]
// Saída: [{"i": quadro, "rostos": [{"x","y","w","h","conf"}]}], em fração do quadro (0..1, origem no alto à esquerda).
import Foundation
import Vision
import AppKit

let args = CommandLine.arguments
let pasta = args[1], saida = args[2]
let passo = args.count > 3 ? Int(args[3])! : 2
let arquivos = try FileManager.default.contentsOfDirectory(atPath: pasta).filter { $0.hasSuffix(".jpg") }.sorted()
var resultado: [[String: Any]] = []
for (n, nome) in arquivos.enumerated() where n % passo == 0 {
    let url = URL(fileURLWithPath: pasta).appendingPathComponent(nome)
    guard let img = NSImage(contentsOf: url), let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { continue }
    let req = VNDetectFaceRectanglesRequest()
    try VNImageRequestHandler(cgImage: cg, options: [:]).perform([req])
    let rostos = (req.results ?? []).map { r -> [String: Double] in
        let b = r.boundingBox
        return ["x": Double(b.minX), "y": Double(1 - b.maxY), "w": Double(b.width), "h": Double(b.height), "conf": Double(r.confidence)]
    }
    let i = Int(nome.dropFirst().dropLast(4))!
    resultado.append(["i": i, "rostos": rostos])
}
let dados = try JSONSerialization.data(withJSONObject: resultado, options: [.prettyPrinted])
try dados.write(to: URL(fileURLWithPath: saida))
print("\(resultado.count) quadros analisados → \(saida)")
