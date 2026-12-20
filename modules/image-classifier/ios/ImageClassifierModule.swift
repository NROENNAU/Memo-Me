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
// Höchstens so viele Objekte pro Foto - mehr würden auf einem normalen Foto
// ohnehin zu unübersichtlichen Markern führen (siehe vocabService.ts).
private let maxDetectedObjects = 4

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

    // Findet einzelne, voneinander abgegrenzte Gegenstände im Foto (über
    // Apples eingebaute, modell-freie Salienz-Erkennung - "was sticht im
    // Bild heraus") und klassifiziert jeden gefundenen Bildausschnitt
    // einzeln. So lässt sich - anders als bei classifyImage, das nur Labels
    // fürs ganze Bild liefert - ein Marker direkt auf dem erkannten
    // Gegenstand platzieren, nicht nur irgendwo im Foto. Koordinaten werden
    // normalisiert (0-1) mit Ursprung oben links zurückgegeben, wie in der
    // RN-Oberfläche üblich (Vision selbst nutzt intern unten links).
    AsyncFunction("detectObjects") { (localUri: String) -> [[String: Any]] in
      let cgImage = try loadCGImage(localUri: localUri, maxDimension: maxObjectDetectionDimension)
      let imageWidth = CGFloat(cgImage.width)
      let imageHeight = CGFloat(cgImage.height)

      let saliencyRequest = VNGenerateObjectnessBasedSaliencyImageRequest()
      let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])
      try handler.perform([saliencyRequest])

      guard let saliencyObservation = saliencyRequest.results?.first,
        let salientObjects = saliencyObservation.salientObjects
      else {
        return []
      }

      var results: [[String: Any]] = []

      for boundingBoxObservation in salientObjects.prefix(maxDetectedObjects) {
        // Vision liefert normalisierte Rechtecke mit Ursprung unten links
        // (Y wächst nach oben) - für das Zuschneiden des CGImage (Ursprung
        // oben links, Y wächst nach unten) muss Y gespiegelt werden.
        let box = boundingBoxObservation.boundingBox
        let topLeftY = 1 - box.origin.y - box.height

        let cropRect = CGRect(
          x: box.origin.x * imageWidth,
          y: topLeftY * imageHeight,
          width: box.width * imageWidth,
          height: box.height * imageHeight
        ).integral.intersection(CGRect(x: 0, y: 0, width: imageWidth, height: imageHeight))

        guard cropRect.width > 1, cropRect.height > 1,
          let croppedImage = cgImage.cropping(to: cropRect)
        else {
          continue
        }

        let classifyRequest = VNClassifyImageRequest()
        let classifyHandler = VNImageRequestHandler(cgImage: croppedImage, options: [:])
        try? classifyHandler.perform([classifyRequest])

        guard let topLabel = classifyRequest.results?.first else { continue }

        results.append([
          "identifier": topLabel.identifier,
          "confidence": topLabel.confidence,
          "x": box.origin.x + box.width / 2,
          "y": topLeftY + box.height / 2,
          "width": box.width,
          "height": box.height,
        ])
      }

      return results
    }
  }
}
