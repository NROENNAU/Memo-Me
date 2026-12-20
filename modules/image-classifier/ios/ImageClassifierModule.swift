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

// MARK: - "scene": Gesamtbild-Klassifikation für Szenenbestandteile

// Große Szenenbestandteile ohne harte Kontur (Himmel, Meer, Berge, Wald,
// ...) kann kein Objekterkennungsmodell sinnvoll als "Objekt mit
// Begrenzung" liefern - dafür wird stattdessen ganz normal das gesamte
// Foto klassifiziert (wie classifyImage) und mehrere Top-Labels
// zurückgegeben, statt eine Position vorzutäuschen, die es so nicht gibt.
// x/y/width/height sind hier reine Platzhalter und werden auf der
// JS-Seite für diese Art Treffer ignoriert.
private func detectSceneLabels(in cgImage: CGImage) -> [[String: Any]] {
  let request = VNClassifyImageRequest()
  let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])
  try? handler.perform([request])

  return (request.results ?? []).prefix(maxSceneLabelCandidates).map { observation in
    [
      "identifier": observation.identifier,
      "confidence": observation.confidence,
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
    // 2) "scene" - große Szenenbestandteile ohne harte Kontur (Himmel,
    //    Wasser, Berge, Wald, ...), für die es bewusst keine erfundene
    //    Position gibt (siehe detectSceneLabels).
    // Die Unterscheidung "thing" vs. "scene" trifft erst das Vokabular auf
    // der JS-Seite (jeder Eintrag trägt dort selbst sein `kind`) - hier
    // werden einfach beide Quellen zusammen zurückgegeben.
    AsyncFunction("detectObjects") { (localUri: String) -> [[String: Any]] in
      let cgImage = try loadCGImage(localUri: localUri, maxDimension: maxObjectDetectionDimension)

      var results: [[String: Any]] = []
      results.append(contentsOf: detectThings(in: cgImage))
      results.append(contentsOf: detectSceneLabels(in: cgImage))
      return results
    }
  }
}
