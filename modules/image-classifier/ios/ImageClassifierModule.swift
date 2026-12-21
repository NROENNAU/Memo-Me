import ExpoModulesCore
import Vision
import ImageIO
import CoreGraphics
import TensorFlowLite

// Wird geworfen, wenn sich aus der übergebenen URI kein Bild laden lässt
// (z. B. eine ph://-Referenz statt eines echten Dateipfads).
internal final class ImageLoadException: Exception {
  override var reason: String {
    "Could not load image data from the given local URI"
  }
}

// Die Bilderkennung braucht kein hochauflösendes Foto - ein kleines
// Vorschaubild reicht für die Klassifikation und lässt sich über ImageIO
// direkt beim Dekodieren erzeugen, ohne das Foto in voller Auflösung
// laden zu müssen. Das war der eigentliche Flaschenhals beim Laden einer
// Quizrunde, gerade bei "Eigene Auswahl" mit ihrem großen Fotopool.
private let maxThumbnailDimension: CGFloat = 320
// Für die Erkennung in detectObjects lohnt sich etwas mehr Auflösung - die
// Modelle skalieren ohnehin auf 448 bzw. 512 Pixel.
private let maxObjectDetectionDimension: CGFloat = 640
// Höchstens so viele klar abgegrenzte Einzelobjekte pro Foto - die JS-Seite
// filtert davon nochmals nach Konfidenz.
private let maxThingsPerPhoto = 10
// Grobe Vorfilterung direkt nach dem Modell - die eigentliche, strengere
// Schwelle wendet die JS-Seite an.
private let thingMinRawConfidence: Float = 0.3
// Höchstens so viele Szenen-Label-Kandidaten aus der Gesamtbild-
// Klassifikation - die JS-Seite matcht diese gegen das Vokabular und
// verwirft den Großteil ohnehin wieder.
private let maxSceneLabelCandidates = 15
// Statt einer festen Konfidenzschwelle nutzt Apples Klassifikator je Label
// eine eigene Precision/Recall-Kurve - eine rohe Konfidenz von 0.4 kann bei
// "sky" sicher, bei einem anderen Label reiner Zufall sein.
private let sceneLabelPrecision: Float = 0.8

private func loadCGImage(localUri: String, maxDimension: CGFloat) throws -> CGImage {
  guard let url = URL(string: localUri),
    let imageSource = CGImageSourceCreateWithURL(url as CFURL, nil)
  else {
    throw ImageLoadException()
  }

  let thumbnailOptions: [CFString: Any] = [
    kCGImageSourceCreateThumbnailFromImageAlways: true,
    kCGImageSourceThumbnailMaxPixelSize: maxDimension,
    // Wendet die EXIF-Ausrichtung direkt an, damit das Vorschaubild schon
    // korrekt gedreht ist - wichtig, damit Positionen später zur
    // sichtbaren Bildausrichtung passen.
    kCGImageSourceCreateThumbnailWithTransform: true,
  ]

  guard
    let cgImage = CGImageSourceCreateThumbnailAtIndex(imageSource, 0, thumbnailOptions as CFDictionary)
  else {
    throw ImageLoadException()
  }
  return cgImage
}

// Skaliert das Foto auf size x size (gestreckt statt zugeschnitten, damit
// am Rand nichts verloren geht) und liefert die RGB-Bytes zeilenweise von
// oben links - das Eingabeformat beider TFLite-Modelle.
private func rgbBytes(of cgImage: CGImage, size: Int) -> [UInt8]? {
  var rgba = [UInt8](repeating: 0, count: size * size * 4)
  let drawn: Bool = rgba.withUnsafeMutableBytes { buffer in
    guard
      let context = CGContext(
        data: buffer.baseAddress,
        width: size,
        height: size,
        bitsPerComponent: 8,
        bytesPerRow: size * 4,
        space: CGColorSpaceCreateDeviceRGB(),
        bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue
      )
    else { return false }
    context.interpolationQuality = .high
    context.draw(cgImage, in: CGRect(x: 0, y: 0, width: size, height: size))
    return true
  }
  guard drawn else { return nil }

  var rgb = [UInt8](repeating: 0, count: size * size * 3)
  for pixel in 0..<(size * size) {
    rgb[pixel * 3] = rgba[pixel * 4]
    rgb[pixel * 3 + 1] = rgba[pixel * 4 + 1]
    rgb[pixel * 3 + 2] = rgba[pixel * 4 + 2]
  }
  return rgb
}

// Kopiert statt die Bytes direkt umzudeuten - Data garantiert keine
// passende Speicherausrichtung für Float.
// Mittlere Farbe (RGB 0-255) an den gegebenen Pixeln eines size x size
// großen RGB-Puffers - für Farbwörter ("der blaue Himmel").
private func averageColor(_ rgb: [UInt8], size: Int, pixels: [(row: Int, col: Int)]) -> [Int]? {
  guard !pixels.isEmpty else { return nil }
  var sums = [0, 0, 0]
  for pixel in pixels {
    let index = (pixel.row * size + pixel.col) * 3
    guard index + 2 < rgb.count else { continue }
    sums[0] += Int(rgb[index])
    sums[1] += Int(rgb[index + 1])
    sums[2] += Int(rgb[index + 2])
  }
  return sums.map { Int((Double($0) / Double(pixels.count)).rounded()) }
}

// Stichproben im mittleren Teil einer Begrenzung (der Rand gehört oft
// schon zum Hintergrund).
private func centerSamples(size: Int, xMin: Double, yMin: Double, xMax: Double, yMax: Double) -> [(row: Int, col: Int)] {
  let steps = 12
  let insetX = (xMax - xMin) * 0.3
  let insetY = (yMax - yMin) * 0.3
  var samples: [(row: Int, col: Int)] = []
  for i in 0..<steps {
    for j in 0..<steps {
      let x = xMin + insetX + (xMax - xMin - 2 * insetX) * (Double(j) + 0.5) / Double(steps)
      let y = yMin + insetY + (yMax - yMin - 2 * insetY) * (Double(i) + 0.5) / Double(steps)
      samples.append((row: min(size - 1, max(0, Int(y * Double(size)))), col: min(size - 1, max(0, Int(x * Double(size))))))
    }
  }
  return samples
}

private func floatArray(_ data: Data) -> [Float] {
  var result = [Float](repeating: 0, count: data.count / MemoryLayout<Float>.stride)
  _ = result.withUnsafeMutableBytes { data.copyBytes(to: $0) }
  return result
}

// Sucht eine mitgelieferte Ressource im App-Bundle. Da dieses Modul per
// CocoaPods eingebunden wird, ist vorab nicht sicher, in welchem Bundle sie
// am Ende landet - deshalb wird an mehreren plausiblen Stellen gesucht.
private func locateResource(_ name: String, ext: String) -> URL? {
  var candidateBundles: [Bundle] = [Bundle(for: ImageClassifierModule.self), Bundle.main]
  if let resourceBundleURL = Bundle(for: ImageClassifierModule.self)
    .url(forResource: "ImageClassifier", withExtension: "bundle"),
    let resourceBundle = Bundle(url: resourceBundleURL)
  {
    candidateBundles.append(resourceBundle)
  }
  for bundle in candidateBundles {
    if let url = bundle.url(forResource: name, withExtension: ext) {
      return url
    }
  }
  return nil
}

// Ein TFLite-Modell, das beim ersten Zugriff einmalig geladen und danach
// wiederverwendet wird. Ein Interpreter ist nicht threadsicher, daher läuft
// jeder Aufruf unter einer Sperre.
private final class TFLiteModel {
  private let fileName: String
  private let lock = NSLock()
  private var interpreter: TensorFlowLite.Interpreter?
  private var loadAttempted = false

  init(fileName: String) {
    self.fileName = fileName
  }

  func run<T>(_ body: (TensorFlowLite.Interpreter) throws -> T) -> T? {
    lock.lock()
    defer { lock.unlock() }
    if !loadAttempted {
      loadAttempted = true
      if let url = locateResource(fileName, ext: "tflite") {
        var options = TensorFlowLite.Interpreter.Options()
        options.threadCount = 2
        if let loaded = try? TensorFlowLite.Interpreter(modelPath: url.path, options: options),
          (try? loaded.allocateTensors()) != nil
        {
          interpreter = loaded
        }
      }
    }
    guard let interpreter = interpreter else { return nil }
    return try? body(interpreter)
  }
}

// MARK: - "object": echte Objekterkennung mit Begrenzung

// Googles kostenloses EfficientDet-Lite2-Modell (COCO, 80 Klassen,
// Apache-2.0, ca. 7 MB) mit eingebauter Non-Maximum-Suppression.
private let objectDetectionModel = TFLiteModel(fileName: "efficientdet_lite2")
private let objectModelInputSize = 448

// 90 Zeilen, 0-basiert passend zum Klassenindex des Modells; "???" sind
// unbenutzte COCO-Plätze.
private let objectLabels: [String] = {
  guard let url = locateResource("efficientdet_labels", ext: "txt"),
    let text = try? String(contentsOf: url, encoding: .utf8)
  else { return [] }
  return text.split(separator: "\n", omittingEmptySubsequences: false)
    .map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }
}()

private func outputTensor(named name: String, fallbackIndex: Int, in interpreter: TensorFlowLite.Interpreter) throws -> TensorFlowLite.Tensor {
  for index in 0..<interpreter.outputTensorCount {
    let tensor = try interpreter.output(at: index)
    if tensor.name == name { return tensor }
  }
  return try interpreter.output(at: fallbackIndex)
}

private func detectThings(in cgImage: CGImage) -> [[String: Any]] {
  let labels = objectLabels
  guard !labels.isEmpty, let rgb = rgbBytes(of: cgImage, size: objectModelInputSize) else { return [] }

  let results: [[String: Any]]? = objectDetectionModel.run { interpreter in
    try interpreter.copy(Data(rgb), toInputAt: 0)
    try interpreter.invoke()

    let boxes = floatArray(try outputTensor(named: "StatefulPartitionedCall:3", fallbackIndex: 0, in: interpreter).data)
    let classes = floatArray(try outputTensor(named: "StatefulPartitionedCall:2", fallbackIndex: 1, in: interpreter).data)
    let scores = floatArray(try outputTensor(named: "StatefulPartitionedCall:1", fallbackIndex: 2, in: interpreter).data)
    let count = floatArray(try outputTensor(named: "StatefulPartitionedCall:0", fallbackIndex: 3, in: interpreter).data)

    let detectionCount = min(Int(count.first ?? 0), scores.count, classes.count, boxes.count / 4)
    var things: [[String: Any]] = []
    for i in 0..<max(detectionCount, 0) {
      let score = scores[i]
      guard score >= thingMinRawConfidence else { continue }
      let classIndex = Int(classes[i])
      guard classIndex >= 0, classIndex < labels.count else { continue }
      let label = labels[classIndex]
      guard !label.isEmpty, label != "???" else { continue }

      // [ymin, xmin, ymax, xmax], normalisiert, Ursprung oben links.
      let yMin = Double(min(max(boxes[i * 4], 0), 1))
      let xMin = Double(min(max(boxes[i * 4 + 1], 0), 1))
      let yMax = Double(min(max(boxes[i * 4 + 2], 0), 1))
      let xMax = Double(min(max(boxes[i * 4 + 3], 0), 1))
      let width = xMax - xMin
      let height = yMax - yMin
      guard width > 0, height > 0 else { continue }

      var thing: [String: Any] = [
        "identifier": label,
        "confidence": Double(score),
        "source": "object",
        "x": xMin + width / 2,
        "y": yMin + height / 2,
        "width": width,
        "height": height,
      ]
      let samples = centerSamples(size: objectModelInputSize, xMin: xMin, yMin: yMin, xMax: xMax, yMax: yMax)
      if let color = averageColor(rgb, size: objectModelInputSize, pixels: samples) {
        thing["color"] = color
      }
      things.append(thing)
    }
    return things
  }

  return Array(
    (results ?? [])
      .sorted { ($0["confidence"] as? Double ?? 0) > ($1["confidence"] as? Double ?? 0) }
      .prefix(maxThingsPerPhoto)
  )
}

// MARK: - "segmentation": pixelgenaue Flächen (Himmel, Meer, Baum, ...)

// Googles kostenloses DeepLabV3+-Modell (MobileNet-EdgeTPUv2, ADE20K,
// Apache-2.0, ca. 4 MB). Es ordnet jedem Pixel eine von 32 Klassen zu - so
// sitzt "Himmel" garantiert im Himmel statt irgendwo im Foto.
private let segmentationModel = TFLiteModel(fileName: "ade20k_segmentation")
private let segmentationInputSize = 512
// Die Klassenkarte wird für die Auswertung auf dieses Raster verkleinert.
private let segmentationGridSize = 64
// Kleinere Flächen sind zu unsicher bzw. für einen Marker zu klein.
private let segmentationMinAreaFraction = 0.03
// Passt um den Markerpunkt kein Kreis mit diesem Radius (in Fotobreiten),
// ist die Fläche zu schmal für einen Marker (z. B. ein dünner Streifen
// Himmel am oberen Rand) - das Wort erscheint dann unter dem Foto.
private let segmentationMinMarkerRadius = 0.04

// Reihenfolge = Klassenindex des Modells (0 = Hintergrund/sonstiges).
private let segmentationClassNames = [
  "background", "wall", "building", "sky", "floor", "tree", "ceiling", "road", "bed", "windowpane",
  "grass", "cabinet", "sidewalk", "person", "earth", "door", "table", "mountain", "plant", "curtain",
  "chair", "car", "water", "painting", "sofa", "shelf", "house", "sea", "mirror", "rug", "field",
  "armchair",
]

// Nur diese Klassen werden ausgewertet, ähnliche zu einer Fläche
// zusammengefasst. Bewusst weggelassen: Wand, Boden, Decke, Gemälde, Erde
// und Gehweg (draußen oft verwechselt, z. B. Wand für eine Stadt in der
// Ferne oder Gemälde für einen Bildschirm) sowie Person und Auto, die die
// Objekterkennung genauer findet.
private let segmentationGroups: [[String]] = [
  ["sky"], ["tree"], ["grass", "field"], ["mountain"], ["water", "sea"], ["road"],
  ["building", "house"], ["plant"], ["table"], ["chair", "armchair"], ["sofa"], ["bed"],
  ["curtain"], ["mirror"], ["rug"], ["shelf", "cabinet"], ["door"], ["windowpane"],
]

private func detectSegments(in cgImage: CGImage) -> [[String: Any]] {
  guard let rgb = rgbBytes(of: cgImage, size: segmentationInputSize) else { return [] }
  // Modell erwartet int8: Pixelwert - 128.
  let input = Data(rgb.map { UInt8(truncatingIfNeeded: Int($0) - 128) })

  let classMap: [Int]? = segmentationModel.run { interpreter in
    try interpreter.copy(input, toInputAt: 0)
    try interpreter.invoke()
    // Ausgabe: Klassenindex je Pixel (512 x 512, als Float).
    let pixels = floatArray(try interpreter.output(at: 0).data)
    guard pixels.count == segmentationInputSize * segmentationInputSize else { return [] }

    let step = segmentationInputSize / segmentationGridSize
    var grid = [Int](repeating: 0, count: segmentationGridSize * segmentationGridSize)
    for row in 0..<segmentationGridSize {
      for col in 0..<segmentationGridSize {
        let pixelRow = row * step + step / 2
        let pixelCol = col * step + step / 2
        grid[row * segmentationGridSize + col] = Int(pixels[pixelRow * segmentationInputSize + pixelCol])
      }
    }
    return grid
  }
  guard let classMap = classMap, !classMap.isEmpty else { return [] }

  let regions = RegionAnalysis.analyze(
    classMap: classMap,
    gridSize: segmentationGridSize,
    classNames: segmentationClassNames,
    groups: segmentationGroups,
    minAreaFraction: segmentationMinAreaFraction
  )

  let step = segmentationInputSize / segmentationGridSize
  return regions.map { region -> [String: Any] in
    // Fläche zu schmal für einen Marker: ohne Position melden.
    let size = region.inscribedRadius >= segmentationMinMarkerRadius ? region.inscribedRadius * 2 : 0
    var segment: [String: Any] = [
      "identifier": region.label,
      "confidence": region.areaFraction,
      "source": "segmentation",
      "x": region.x,
      "y": region.y,
      "width": size,
      "height": size,
    ]
    let samples = region.cells.map { cell in
      (row: (cell / segmentationGridSize) * step + step / 2, col: (cell % segmentationGridSize) * step + step / 2)
    }
    if let color = averageColor(rgb, size: segmentationInputSize, pixels: samples) {
      segment["color"] = color
    }
    return segment
  }
}

// MARK: - "scene": Gesamtbild-Klassifikation

private func classify(_ cgImage: CGImage) -> [VNClassificationObservation] {
  let request = VNClassifyImageRequest()
  let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])
  try? handler.perform([request])
  return request.results ?? []
}

// Ergänzt Wörter, die weder Objekterkennung noch Segmentierung kennen
// (Strand, Sonnenuntergang, Blumen, ...). Apple sagt nur, DASS so etwas im
// Foto ist, nicht WO - daher ohne Position (width/height = 0); die JS-Seite
// bietet sie unter dem Foto an.
private func detectSceneLabels(in cgImage: CGImage) -> [[String: Any]] {
  classify(cgImage)
    .filter { $0.hasMinimumRecall(0.01, forPrecision: sceneLabelPrecision) }
    .sorted { $0.confidence > $1.confidence }
    .prefix(maxSceneLabelCandidates)
    .map { observation -> [String: Any] in
      [
        "identifier": observation.identifier,
        "confidence": Double(observation.confidence),
        "source": "scene",
        "x": 0.5,
        "y": 0.5,
        "width": 0,
        "height": 0,
      ]
    }
}

public class ImageClassifierModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ImageClassifier")

    // Klassifiziert ein Foto komplett on-device über Apples eingebauten
    // Vision-Bildklassifikator (kein eigenes Modell, kein Netzwerkzugriff).
    // Liefert eine Liste von Labels mit Konfidenz (0-1), absteigend sortiert.
    AsyncFunction("classifyImage") { (localUri: String) -> [[String: Any]] in
      let cgImage = try loadCGImage(localUri: localUri, maxDimension: maxThumbnailDimension)

      let request = VNClassifyImageRequest()
      let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])
      try handler.perform([request])

      return (request.results ?? []).map { observation in
        ["identifier": observation.identifier, "confidence": observation.confidence]
      }
    }

    // Findet mehrere, voneinander verschiedene Dinge im Foto - aus drei
    // Quellen, alle komplett auf dem Gerät:
    // 1) "object" - klar abgegrenzte Einzelobjekte (Person, Tier, Rucksack,
    //    Flasche, ...) mit echter Begrenzung (EfficientDet-Lite2).
    // 2) "segmentation" - Flächen (Himmel, Meer, Baum, Berg, Tisch, ...) mit
    //    einem Markerpunkt garantiert auf der Fläche (DeepLabV3+, ADE20K).
    // 3) "scene" - weitere Wörter aus Apples Gesamtbild-Klassifikation, ohne
    //    Position.
    // Reihenfolge: Objekte, Flächen, Szenen.
    AsyncFunction("detectObjects") { (localUri: String) -> [[String: Any]] in
      let cgImage = try loadCGImage(localUri: localUri, maxDimension: maxObjectDetectionDimension)

      var results: [[String: Any]] = []
      results.append(contentsOf: detectThings(in: cgImage))
      results.append(contentsOf: detectSegments(in: cgImage))
      results.append(contentsOf: detectSceneLabels(in: cgImage))
      return results
    }
  }
}
