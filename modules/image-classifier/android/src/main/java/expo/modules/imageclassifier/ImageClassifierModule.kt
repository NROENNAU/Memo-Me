package expo.modules.imageclassifier

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.media.ExifInterface
import android.net.Uri
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.label.ImageLabeling
import com.google.mlkit.vision.label.defaults.ImageLabelerOptions
import com.google.mlkit.vision.objects.ObjectDetection
import com.google.mlkit.vision.objects.defaults.ObjectDetectorOptions
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.Promise

// Die Bilderkennung braucht kein hochauflösendes Foto - ein kleines
// Vorschaubild reicht für die Klassifikation. Fotos in voller Auflösung zu
// dekodieren war der eigentliche Flaschenhals beim Laden einer Quizrunde,
// gerade bei "Eigene Auswahl" mit ihrem großen Fotopool.
private const val MAX_THUMBNAIL_DIMENSION = 320
// Für die Objekterkennung (siehe detectObjects) lohnt sich etwas mehr
// Auflösung, damit kleinere Gegenstände im Bild nicht untergehen und sich
// nach dem Zuschneiden auf die erkannte Begrenzung noch sauber klassifizieren
// lassen.
private const val MAX_OBJECT_DETECTION_DIMENSION = 640
// Höchstens so viele Einzelobjekte über ML Kits Objekterkennung - die
// erkennt klar abgegrenzte Gegenstände (Personen, Möbel, Fahrzeuge, ...),
// aber kaum je Szenenbestandteile wie Himmel oder Wasser.
private const val MAX_DETECTED_OBJECTS = 2
// Festes Raster über das ganze Bild (Spalten x Zeilen), damit auch große
// Szenenbestandteile erfasst werden, die die Objekterkennung übergeht, weil
// sie kein abgegrenztes "Objekt" sind (Himmel, Wasser, Berge, Wald, ...).
private const val GRID_COLUMNS = 2
private const val GRID_ROWS = 2
// Obergrenze für die Gesamtzahl zurückgegebener Treffer (Objekterkennung +
// Raster, vor Deduplizierung/Vokabel-Zuordnung auf der JS-Seite).
private const val MAX_TOTAL_RESULTS = 6

// Dekodiert nur ein heruntergesampeltes Bitmap statt der vollen Auflösung -
// deutlich schneller und speicherschonender, da BitmapFactory die
// Verkleinerung direkt beim Dekodieren vornimmt.
private fun decodeSampledBitmap(context: Context, uri: Uri, maxDimension: Int): Bitmap? {
  val boundsOptions = BitmapFactory.Options().apply { inJustDecodeBounds = true }
  context.contentResolver.openInputStream(uri)?.use { stream ->
    BitmapFactory.decodeStream(stream, null, boundsOptions)
  } ?: return null

  var sampleSize = 1
  var width = boundsOptions.outWidth
  var height = boundsOptions.outHeight
  while (width / 2 >= maxDimension || height / 2 >= maxDimension) {
    width /= 2
    height /= 2
    sampleSize *= 2
  }

  val decodeOptions = BitmapFactory.Options().apply { inSampleSize = sampleSize }
  return context.contentResolver.openInputStream(uri)?.use { stream ->
    BitmapFactory.decodeStream(stream, null, decodeOptions)
  }
}

// BitmapFactory dreht nicht automatisch nach EXIF - das muss hier manuell
// nachgeholt werden, sonst könnte die Ausrichtung die Klassifikation verfälschen.
private fun rotationDegreesFromExif(context: Context, uri: Uri): Int {
  return try {
    context.contentResolver.openInputStream(uri)?.use { stream ->
      when (
        ExifInterface(stream).getAttributeInt(
          ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL
        )
      ) {
        ExifInterface.ORIENTATION_ROTATE_90 -> 90
        ExifInterface.ORIENTATION_ROTATE_180 -> 180
        ExifInterface.ORIENTATION_ROTATE_270 -> 270
        else -> 0
      }
    } ?: 0
  } catch (error: Exception) {
    0
  }
}

private fun rotateBitmapIfNeeded(bitmap: Bitmap, degrees: Int): Bitmap {
  if (degrees == 0) return bitmap
  val matrix = Matrix().apply { postRotate(degrees.toFloat()) }
  return Bitmap.createBitmap(bitmap, 0, 0, bitmap.width, bitmap.height, matrix, true)
}

private fun loadBitmap(context: Context, localUri: String, maxDimension: Int): Bitmap {
  val uri = Uri.parse(localUri)
  val sampled = decodeSampledBitmap(context, uri, maxDimension)
    ?: throw IllegalStateException("Bitmap decoding returned null")
  return rotateBitmapIfNeeded(sampled, rotationDegreesFromExif(context, uri))
}

class ImageClassifierModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ImageClassifier")

    // Klassifiziert ein Foto komplett on-device über Google ML Kit Image
    // Labeling (eingebautes Basismodell, kein eigenes Modell, kein
    // Netzwerkzugriff). Liefert eine Liste von Labels mit Konfidenz (0-1).
    AsyncFunction("classifyImage") { localUri: String, promise: Promise ->
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()

      val image = try {
        InputImage.fromBitmap(loadBitmap(context, localUri, MAX_THUMBNAIL_DIMENSION), 0)
      } catch (error: Exception) {
        promise.reject("ERR_IMAGE_LOAD", "Could not load image at $localUri", error)
        return@AsyncFunction
      }

      val labeler = ImageLabeling.getClient(ImageLabelerOptions.DEFAULT_OPTIONS)
      labeler.process(image)
        .addOnSuccessListener { labels ->
          val results = labels.map { label ->
            mapOf("identifier" to label.text, "confidence" to label.confidence)
          }
          promise.resolve(results)
        }
        .addOnFailureListener { error ->
          promise.reject("ERR_CLASSIFY", error.message ?: "Image classification failed", error)
        }
    }

    // Findet mehrere, voneinander verschiedene Dinge im Foto und ordnet jedem
    // eine eigene Position zu - kombiniert zwei Quellen:
    // 1) Google ML Kits eingebaute, modell-freie Objekterkennung (liefert nur
    //    Begrenzungsrahmen, keine konkrete Bezeichnung) für klar abgegrenzte
    //    Einzelobjekte (Person, Möbel, Fahrzeug, ...). Erkennt aber kaum je
    //    Szenenbestandteile wie Himmel oder Wasser, da die nicht als
    //    "Objekt" gelten.
    // 2) Ein festes Raster über das ganze Bild, das genau solche großen
    //    Szenenbestandteile einfängt, indem jede Rasterzelle einzeln
    //    klassifiziert wird.
    // Für beide gilt: der jeweilige Bildausschnitt wird einzeln über
    // dieselbe Bildklassifikation wie classifyImage klassifiziert - nur
    // dass sich so, anders als bei einer Klassifikation des gesamten Fotos,
    // ein Marker direkt auf die zugehörige Bildstelle setzen lässt.
    // Koordinaten werden normalisiert (0-1) mit Ursprung oben links
    // zurückgegeben (entspricht bereits der Bitmap-Konvention, anders als
    // bei Apple Vision auf iOS).
    AsyncFunction("detectObjects") { localUri: String, promise: Promise ->
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()

      val bitmap = try {
        loadBitmap(context, localUri, MAX_OBJECT_DETECTION_DIMENSION)
      } catch (error: Exception) {
        promise.reject("ERR_IMAGE_LOAD", "Could not load image at $localUri", error)
        return@AsyncFunction
      }

      if (bitmap.width <= 0 || bitmap.height <= 0) {
        promise.resolve(emptyList<Map<String, Any>>())
        return@AsyncFunction
      }

      val labeler = ImageLabeling.getClient(ImageLabelerOptions.DEFAULT_OPTIONS)
      val combinedResults = mutableListOf<Map<String, Any>>()
      // Zwei unabhängige Phasen (Objekterkennung, Raster) - erst wenn beide
      // fertig sind, wird die Promise mit dem gemeinsamen Ergebnis aufgelöst.
      var pendingPhases = 2

      fun finishPhaseIfAllDone() {
        pendingPhases -= 1
        if (pendingPhases == 0) {
          promise.resolve(combinedResults.take(MAX_TOTAL_RESULTS))
        }
      }

      // Schneidet den angegebenen Bereich aus, klassifiziert ihn und ruft
      // onDone mit dem Ergebnis (oder null bei Fehler/keinem Label) auf.
      fun classifyCrop(left: Int, top: Int, width: Int, height: Int, onDone: (Map<String, Any>?) -> Unit) {
        val safeLeft = left.coerceIn(0, bitmap.width - 1)
        val safeTop = top.coerceIn(0, bitmap.height - 1)
        val safeWidth = width.coerceIn(1, bitmap.width - safeLeft)
        val safeHeight = height.coerceIn(1, bitmap.height - safeTop)

        val cropped = try {
          Bitmap.createBitmap(bitmap, safeLeft, safeTop, safeWidth, safeHeight)
        } catch (error: Exception) {
          null
        }

        if (cropped == null) {
          onDone(null)
          return
        }

        labeler.process(InputImage.fromBitmap(cropped, 0))
          .addOnSuccessListener { labels ->
            val topLabel = labels.firstOrNull()
            if (topLabel == null) {
              onDone(null)
            } else {
              onDone(
                mapOf(
                  "identifier" to topLabel.text,
                  "confidence" to topLabel.confidence,
                  "x" to ((safeLeft + safeWidth / 2f) / bitmap.width),
                  "y" to ((safeTop + safeHeight / 2f) / bitmap.height),
                  "width" to (safeWidth.toFloat() / bitmap.width),
                  "height" to (safeHeight.toFloat() / bitmap.height)
                )
              )
            }
          }
          .addOnFailureListener { onDone(null) }
      }

      // 1) ML Kits Objekterkennung für klar abgegrenzte Einzelobjekte.
      val detectorOptions = ObjectDetectorOptions.Builder()
        .setDetectorMode(ObjectDetectorOptions.SINGLE_IMAGE_MODE)
        .enableMultipleObjects()
        .build()
      val detector = ObjectDetection.getClient(detectorOptions)

      detector.process(InputImage.fromBitmap(bitmap, 0))
        .addOnSuccessListener { detectedObjects ->
          val candidates = detectedObjects.take(MAX_DETECTED_OBJECTS)
          if (candidates.isEmpty()) {
            finishPhaseIfAllDone()
            return@addOnSuccessListener
          }

          var remaining = candidates.size
          candidates.forEach { detectedObject ->
            val box = detectedObject.boundingBox
            classifyCrop(box.left, box.top, box.width(), box.height()) { result ->
              if (result != null) combinedResults.add(result)
              remaining -= 1
              if (remaining == 0) finishPhaseIfAllDone()
            }
          }
        }
        .addOnFailureListener { finishPhaseIfAllDone() }

      // 2) Festes Raster für Szenenbestandteile, die die Objekterkennung übergeht.
      val tileWidth = (bitmap.width / GRID_COLUMNS).coerceAtLeast(1)
      val tileHeight = (bitmap.height / GRID_ROWS).coerceAtLeast(1)
      var tileRemaining = GRID_COLUMNS * GRID_ROWS
      for (row in 0 until GRID_ROWS) {
        for (column in 0 until GRID_COLUMNS) {
          classifyCrop(column * tileWidth, row * tileHeight, tileWidth, tileHeight) { result ->
            if (result != null) combinedResults.add(result)
            tileRemaining -= 1
            if (tileRemaining == 0) finishPhaseIfAllDone()
          }
        }
      }
    }
  }
}
