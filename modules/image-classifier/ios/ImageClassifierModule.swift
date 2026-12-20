import ExpoModulesCore
import Vision
import ImageIO
import CoreGraphics
import CoreML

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
// Für die Objekterkennung (siehe detectObjects) lohnt sich etwas mehr
// Auflösung, damit kleinere Gegenstände im Foto nicht untergehen.
private let maxObjectDetectionDimension: CGFloat = 640
// Höchstens so viele klar abgegrenzte Einzelobjekte (aus dem echten
// Erkennungsmodell) pro Foto - mehr würden ohnehin unübersichtlich.
private let maxThingsPerPhoto = 6
// Höchstens so viele Szenen-Label-Kandidaten aus der Gesamtbild-
// Klassifikation - die JS-Seite matcht diese gegen das Vokabular und
// verwirft den Großteil ohnehin wieder.
private let maxSceneLabelCandidates = 15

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
    // korrekt gedreht ist - wichtig, damit Begrenzungsrahmen später zur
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

// Sucht die Objekterkennungs-Modelldatei im App-Bundle - entweder schon von
// Xcode zu .mlmodelc vorkompiliert, oder noch als rohe .mlmodel-Ressource
// (dann wird weiter unten zur Laufzeit per MLModel.compileModel(at:)
// kompiliert). Da dieses Modul per CocoaPods eingebunden wird, ist vorab
// nicht sicher, in welchem Bundle/Format die Ressource am Ende landet -
// deshalb wird an mehreren plausiblen Stellen gesucht statt sich auf eine
// einzige Annahme zu verlassen.
private func locateObjectDetectionModelResource() -> URL? {
  let fileName = "YOLOv3TinyInt8LUT"
  var candidateBundles: [Bundle] = [Bundle(for: ImageClassifierModule.self), Bundle.main]

  if let resourceBundleURL = Bundle(for: ImageClassifierModule.self)
    .url(forResource: "ImageClassifier", withExtension: "bundle"),
    let resourceBundle = Bundle(url: resourceBundleURL)
  {
    candidateBundles.append(resourceBundle)
  }

  for bundle in candidateBundles {
    for ext in ["mlmodelc", "mlmodel"] {
      if let url = bundle.url(forResource: fileName, withExtension: ext) {
        return url
      }
    }
  }
  return nil
}

private func loadObjectDetectionModel() -> MLModel? {
  guard let resourceURL = locateObjectDetectionModelResource() else { return nil }
  do {
    if resourceURL.pathExtension == "mlmodelc" {
      return try MLModel(contentsOf: resourceURL)
    }
    let compiledURL = try MLModel.compileModel(at: resourceURL)
    return try MLModel(contentsOf: compiledURL)
  } catch {
    return nil
  }
}

// Wird beim ersten Zugriff einmalig geladen/kompiliert und danach für die
// Lebensdauer des Prozesses wiederverwendet - globale Swift-Konstanten
// werden lazy und thread-sicher genau einmal initialisiert.
private let objectDetectionModel: MLModel? = loadObjectDetectionModel()

// MARK: - "thing": echte Objekterkennung mit Begrenzung

// Apples offizielles, kostenloses YOLOv3Tiny-Modell (COCO, 80 Klassen,
// Int8-quantisiert, ca. 9 MB) - liefert über Vision automatisch fertige
// VNRecognizedObjectObservation-Ergebnisse (Begrenzung + Label + Konfidenz),
// weil das Modell eine eingebaute Non-Maximum-Suppression-Stufe mit
// String-Klassenlabels enthält, die Vision als Objekterkenner erkennt.
private func detectThings(in cgImage: CGImage) -> [[String: Any]] {
  guard let model = objectDetectionModel else { return [] }

  do {
    let visionModel = try VNCoreMLModel(for: model)
    let request = VNCoreMLRequest(model: visionModel)
    // Das Modell ist auf ein quadratisches 416x416-Eingabebild trainiert -
    // ohne scaleFill würde Vision bei nicht-quadratischen Fotos per
    // Mittenausschnitt beschneiden und Objekte am Rand verlieren.
    request.imageCropAndScaleOption = .scaleFill

    let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])
    try handler.perform([request])

    guard let observations = request.results as? [VNRecognizedObjectObservation] else { return [] }

    let sortedObservations = observations.sorted { lhs, rhs in
      (lhs.labels.first?.confidence ?? 0) > (rhs.labels.first?.confidence ?? 0)
    }

    return sortedObservations.prefix(maxThingsPerPhoto).compactMap { observation -> [String: Any]? in
      guard let topLabel = observation.labels.first else { return nil }
      // Vision liefert normalisierte Rechtecke mit Ursprung unten links
      // (Y wächst nach oben) - die RN-Oberfläche erwartet Ursprung oben
      // links, daher muss Y gespiegelt werden.
      let box = observation.boundingBox
      let topLeftY = 1 - box.origin.y - box.height

      return [
        "identifier": topLabel.identifier,
        "confidence": topLabel.confidence,
        "source": "object",
        "x": box.origin.x + box.width / 2,
        "y": topLeftY + box.height / 2,
        "width": box.width,
        "height": box.height,
      ]
    }
  } catch {
    return []
  }
}

// MARK: - "scene": Gesamtbild-Klassifikation + Lokalisierung

// Szenen-Labels werden über überlappende Fenster lokalisiert: 4x4 Ausschnitte
// mit je 40 % Kantenlänge und 20 % Schrittweite decken das Foto vollständig ab.
private let sceneWindowGridSize = 4
private let sceneWindowSize: CGFloat = 0.4
private let sceneWindowStride: CGFloat = 0.2
// Statt einer festen Konfidenzschwelle nutzt Apples Klassifikator je Label
// eine eigene Precision/Recall-Kurve (hasMinimumRecall(_:forPrecision:)) -
// eine rohe Konfidenz von 0.4 kann bei "sky" sicher, bei einem anderen
// Label reiner Zufall sein. Für das Gesamtbild genügt eine hohe Precision
// (Vokabel wird dann ggf. nur unter dem Foto angeboten) ...
private let sceneLabelPrecision: Float = 0.8
// ... für einen Marker AUF dem Foto muss das Label im jeweiligen Fenster noch
// sicherer sein - sonst landet z. B. "Himmel" auf Bäumen, nur weil oben im
// Foto ein schmaler Streifen Himmel zu sehen ist.
private let sceneWindowPrecision: Float = 0.9
// Nachbarfenster fließen in die Position ein, wenn sie fast so stark sind wie
// das beste Fenster - das verfeinert das grobe Fensterraster.
private let sceneNeighborWeightRatio: Float = 0.7

private func isConfident(_ observation: VNClassificationObservation, precision: Float) -> Bool {
  observation.hasMinimumRecall(0.01, forPrecision: precision)
}

private struct SceneWindow {
  let center: CGPoint
  // Nur Labels, die in diesem Fenster sicher erkannt wurden.
  let scores: [String: Float]
}

private func classify(_ cgImage: CGImage) -> [VNClassificationObservation] {
  let request = VNClassifyImageRequest()
  let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])
  try? handler.perform([request])
  return request.results ?? []
}

private func classifySceneWindows(of cgImage: CGImage) -> [SceneWindow] {
  let imageWidth = CGFloat(cgImage.width)
  let imageHeight = CGFloat(cgImage.height)
  var windows: [SceneWindow] = []

  for row in 0..<sceneWindowGridSize {
    for col in 0..<sceneWindowGridSize {
      let originX = CGFloat(col) * sceneWindowStride
      let originY = CGFloat(row) * sceneWindowStride
      let pixelRect = CGRect(
        x: originX * imageWidth,
        y: originY * imageHeight,
        width: sceneWindowSize * imageWidth,
        height: sceneWindowSize * imageHeight
      ).integral

      var scores: [String: Float] = [:]
      if let crop = cgImage.cropping(to: pixelRect) {
        for observation in classify(crop) where isConfident(observation, precision: sceneWindowPrecision) {
          scores[observation.identifier] = observation.confidence
        }
      }
      windows.append(
        SceneWindow(
          center: CGPoint(x: originX + sceneWindowSize / 2, y: originY + sceneWindowSize / 2),
          scores: scores
        )
      )
    }
  }
  return windows
}

// Fragt nicht "was ist in diesem Ausschnitt?" (das lieferte früher z. B.
// "Baum" auf Gesichtern), sondern nur "wo im Foto ist das Label, das das
// Gesamtbild schon sicher enthält, am stärksten?".
private func localize(_ identifier: String, in windows: [SceneWindow]) -> CGPoint? {
  let scores = windows.map { $0.scores[identifier] ?? 0 }
  guard let bestIndex = scores.indices.max(by: { scores[$0] < scores[$1] }) else { return nil }
  let bestScore = scores[bestIndex]
  guard bestScore > 0 else { return nil }

  let bestRow = bestIndex / sceneWindowGridSize
  let bestCol = bestIndex % sceneWindowGridSize
  var weightSum: CGFloat = 0
  var weightedX: CGFloat = 0
  var weightedY: CGFloat = 0

  for (index, score) in scores.enumerated() {
    let row = index / sceneWindowGridSize
    let col = index % sceneWindowGridSize
    // Nur direkte Nachbarn: zwei getrennte Bereiche (z. B. Palmen links und
    // rechts) sollen nicht zu einem Punkt in der Mitte dazwischen gemittelt
    // werden.
    guard abs(row - bestRow) <= 1, abs(col - bestCol) <= 1,
      score >= bestScore * sceneNeighborWeightRatio
    else { continue }
    let weight = CGFloat(score)
    weightedX += windows[index].center.x * weight
    weightedY += windows[index].center.y * weight
    weightSum += weight
  }

  return CGPoint(x: weightedX / weightSum, y: weightedY / weightSum)
}

// Szenenbestandteile ohne harte Kontur (Himmel, Meer, Blumen, Wald, ...)
// kennt das Objekterkennungsmodell nicht. Sie kommen aus der
// Gesamtbild-Klassifikation und werden, wo eindeutig möglich, über die
// Fenster lokalisiert. width/height = 0 bedeutet: keine Position gefunden.
private func detectSceneLabels(in cgImage: CGImage) -> [[String: Any]] {
  let topLabels = classify(cgImage)
    .filter { isConfident($0, precision: sceneLabelPrecision) }
    .sorted { $0.confidence > $1.confidence }
    .prefix(maxSceneLabelCandidates)

  let windows = topLabels.isEmpty ? [] : classifySceneWindows(of: cgImage)

  return topLabels.map { observation -> [String: Any] in
    if let point = localize(observation.identifier, in: windows) {
      return [
        "identifier": observation.identifier,
        "confidence": observation.confidence,
        "source": "scene",
        "x": point.x,
        "y": point.y,
        "width": sceneWindowSize,
        "height": sceneWindowSize,
      ]
    }
    return [
      "identifier": observation.identifier,
      "confidence": observation.confidence,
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

    // Findet mehrere, voneinander verschiedene Dinge im Foto - kombiniert
    // zwei grundverschiedene Quellen, je nach Art des Treffers:
    // 1) "thing" - klar abgegrenzte Einzelobjekte (Person, Tier, Fahrzeug,
    //    Rucksack, Flasche, ...) über ein echtes, mitgeliefertes
    //    Objekterkennungsmodell. Liefert eine echte, zum Objekt passende
    //    Begrenzung.
    // 2) "scene" - Szenenbestandteile ohne harte Kontur (Himmel, Wasser,
    //    Blumen, Wald, ...) aus der Gesamtbild-Klassifikation, wo möglich
    //    über Bildfenster lokalisiert (siehe detectSceneLabels).
    // Objekttreffer stehen zuerst, danach die Szenen-Labels.
    AsyncFunction("detectObjects") { (localUri: String) -> [[String: Any]] in
      let cgImage = try loadCGImage(localUri: localUri, maxDimension: maxObjectDetectionDimension)

      var results: [[String: Any]] = []
      results.append(contentsOf: detectThings(in: cgImage))
      results.append(contentsOf: detectSceneLabels(in: cgImage))
      return results
    }
  }
}
