import ExpoModulesCore
import Vision
import ImageIO
import CoreGraphics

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
// Auflösung, damit kleinere Gegenstände im Bild nicht untergehen und sich
// nach dem Zuschneiden auf die erkannte Begrenzung noch sauber klassifizieren
// lassen.
private let maxObjectDetectionDimension: CGFloat = 640
// Höchstens so viele auffällige Einzelobjekte (Personen, Tiere, Fahrzeuge, ...)
// über die Salienz-Erkennung - die liefert meist nur ein bis zwei wirklich
// abgegrenzte Objekte, mehr braucht es hier nicht.
private let maxSalientObjects = 2
// Festes Raster über das ganze Bild (Spalten x Zeilen), damit auch große
// Szenenbestandteile erfasst werden, die die Salienz-Erkennung ignoriert,
// weil sie kein abgegrenztes "Objekt" sind (Himmel, Wasser, Berge, Wald, ...).
private let gridColumns = 2
private let gridRows = 2
// Obergrenze für die Gesamtzahl zurückgegebener Treffer (Salienz + Raster,
// vor Deduplizierung/Vokabel-Zuordnung auf der JS-Seite).
private let maxDetectedObjects = 6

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

    // Findet mehrere, voneinander verschiedene Dinge im Foto und ordnet
    // jedem eine eigene Position zu - kombiniert zwei Quellen:
    // 1) Apples modell-freie Salienz-Erkennung ("was sticht im Bild
    //    heraus") für klar abgegrenzte Einzelobjekte (Person, Tier, Auto, ...).
    //    Sie erkennt aber kaum je Szenenbestandteile wie Himmel oder Wasser,
    //    da die nicht als "Objekt" gelten.
    // 2) Ein festes Raster über das ganze Bild, das genau solche großen
    //    Szenenbestandteile einfängt, indem jede Rasterzelle einzeln
    //    klassifiziert wird.
    // Für beide gilt: der jeweilige Bildausschnitt wird einzeln über
    // VNClassifyImageRequest klassifiziert, wie bei classifyImage - nur dass
    // sich so, anders als bei einer Klassifikation des gesamten Fotos, ein
    // Marker direkt auf die zugehörige Bildstelle setzen lässt. Koordinaten
    // werden normalisiert (0-1) mit Ursprung oben links zurückgegeben, wie in
    // der RN-Oberfläche üblich (Vision selbst nutzt für Begrenzungsrahmen
    // intern unten links).
    AsyncFunction("detectObjects") { (localUri: String) -> [[String: Any]] in
      let cgImage = try loadCGImage(localUri: localUri, maxDimension: maxObjectDetectionDimension)
      let imageWidth = CGFloat(cgImage.width)
      let imageHeight = CGFloat(cgImage.height)
      guard imageWidth > 0, imageHeight > 0 else { return [] }

      // Klassifiziert einen normalisierten Bildausschnitt (Ursprung oben
      // links, wie in der RN-Oberfläche) und liefert dessen Top-Label.
      func classifyNormalizedRegion(x: CGFloat, y: CGFloat, width: CGFloat, height: CGFloat)
        -> (identifier: String, confidence: Float)?
      {
        let cropRect = CGRect(
          x: x * imageWidth,
          y: y * imageHeight,
          width: width * imageWidth,
          height: height * imageHeight
        ).integral.intersection(CGRect(x: 0, y: 0, width: imageWidth, height: imageHeight))

        guard cropRect.width > 1, cropRect.height > 1,
          let croppedImage = cgImage.cropping(to: cropRect)
        else {
          return nil
        }

        let classifyRequest = VNClassifyImageRequest()
        let classifyHandler = VNImageRequestHandler(cgImage: croppedImage, options: [:])
        try? classifyHandler.perform([classifyRequest])

        guard let topLabel = classifyRequest.results?.first else { return nil }
        return (topLabel.identifier, topLabel.confidence)
      }

      var results: [[String: Any]] = []

      // 1) Salienz-Erkennung für klar abgegrenzte Einzelobjekte.
      let saliencyRequest = VNGenerateObjectnessBasedSaliencyImageRequest()
      let saliencyHandler = VNImageRequestHandler(cgImage: cgImage, options: [:])
      try? saliencyHandler.perform([saliencyRequest])

      if let salientObjects = saliencyRequest.results?.first?.salientObjects {
        for boundingBoxObservation in salientObjects.prefix(maxSalientObjects) {
          // Vision liefert normalisierte Rechtecke mit Ursprung unten links
          // (Y wächst nach oben) - für das Zuschneiden des CGImage (Ursprung
          // oben links, Y wächst nach unten) muss Y gespiegelt werden.
          let box = boundingBoxObservation.boundingBox
          let topLeftY = 1 - box.origin.y - box.height

          guard
            let (identifier, confidence) = classifyNormalizedRegion(
              x: box.origin.x, y: topLeftY, width: box.width, height: box.height)
          else { continue }

          results.append([
            "identifier": identifier,
            "confidence": confidence,
            "x": box.origin.x + box.width / 2,
            "y": topLeftY + box.height / 2,
            "width": box.width,
            "height": box.height,
          ])
        }
      }

      // 2) Festes Raster für Szenenbestandteile, die die Salienz-Erkennung
      // übergeht.
      let tileWidth: CGFloat = 1.0 / CGFloat(gridColumns)
      let tileHeight: CGFloat = 1.0 / CGFloat(gridRows)
      for row in 0..<gridRows {
        for column in 0..<gridColumns {
          let originX = CGFloat(column) * tileWidth
          let originY = CGFloat(row) * tileHeight

          guard
            let (identifier, confidence) = classifyNormalizedRegion(
              x: originX, y: originY, width: tileWidth, height: tileHeight)
          else { continue }

          results.append([
            "identifier": identifier,
            "confidence": confidence,
            "x": originX + tileWidth / 2,
            "y": originY + tileHeight / 2,
            "width": tileWidth,
            "height": tileHeight,
          ])
        }
      }

      return Array(results.prefix(maxDetectedObjects))
    }
  }
}
