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
// Höchstens so viele Objekte pro Foto - mehr würden auf einem normalen Foto
// ohnehin zu unübersichtlichen Markern führen (siehe vocabService.ts).
private const val MAX_DETECTED_OBJECTS = 4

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

    // Findet einzelne, voneinander abgegrenzte Gegenstände im Foto (über
    // Google ML Kits eingebaute, modell-freie Objekterkennung - liefert nur
    // Begrenzungsrahmen, keine konkrete Bezeichnung) und klassifiziert jeden
    // gefundenen Bildausschnitt einzeln über dieselbe Bildklassifikation wie
    // classifyImage. So lässt sich - anders als bei classifyImage, das nur
    // Labels fürs ganze Bild liefert - ein Marker direkt auf dem erkannten
    // Gegenstand platzieren. Koordinaten werden normalisiert (0-1) mit
    // Ursprung oben links zurückgegeben (entspricht bereits der
    // Bitmap-Konvention, anders als bei Apple Vision auf iOS).
    AsyncFunction("detectObjects") { localUri: String, promise: Promise ->
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()

      val bitmap = try {
        loadBitmap(context, localUri, MAX_OBJECT_DETECTION_DIMENSION)
      } catch (error: Exception) {
        promise.reject("ERR_IMAGE_LOAD", "Could not load image at $localUri", error)
        return@AsyncFunction
      }

      val detectorOptions = ObjectDetectorOptions.Builder()
        .setDetectorMode(ObjectDetectorOptions.SINGLE_IMAGE_MODE)
        .enableMultipleObjects()
        .build()
      val detector = ObjectDetection.getClient(detectorOptions)

      detector.process(InputImage.fromBitmap(bitmap, 0))
        .addOnSuccessListener { detectedObjects ->
          val candidates = detectedObjects.take(MAX_DETECTED_OBJECTS)
          if (candidates.isEmpty()) {
            promise.resolve(emptyList<Map<String, Any>>())
            return@addOnSuccessListener
          }

          val results = arrayOfNulls<Map<String, Any>>(candidates.size)
          var remaining = candidates.size
          val labeler = ImageLabeling.getClient(ImageLabelerOptions.DEFAULT_OPTIONS)

          candidates.forEachIndexed { index, detectedObject ->
            val box = detectedObject.boundingBox
            val left = box.left.coerceIn(0, bitmap.width - 1)
            val top = box.top.coerceIn(0, bitmap.height - 1)
            val width = box.width().coerceIn(1, bitmap.width - left)
            val height = box.height().coerceIn(1, bitmap.height - top)

            val cropped = try {
              Bitmap.createBitmap(bitmap, left, top, width, height)
            } catch (error: Exception) {
              null
            }

            if (cropped == null) {
              remaining -= 1
              if (remaining == 0) promise.resolve(results.filterNotNull())
              return@forEachIndexed
            }

            labeler.process(InputImage.fromBitmap(cropped, 0))
              .addOnSuccessListener { labels ->
                val topLabel = labels.firstOrNull()
                if (topLabel != null) {
                  results[index] = mapOf(
                    "identifier" to topLabel.text,
                    "confidence" to topLabel.confidence,
                    "x" to (box.centerX().toFloat() / bitmap.width),
                    "y" to (box.centerY().toFloat() / bitmap.height),
                    "width" to (width.toFloat() / bitmap.width),
                    "height" to (height.toFloat() / bitmap.height)
                  )
                }
              }
              .addOnCompleteListener {
                remaining -= 1
                if (remaining == 0) promise.resolve(results.filterNotNull())
              }
          }
        }
        .addOnFailureListener { error ->
          promise.reject("ERR_DETECT", error.message ?: "Object detection failed", error)
        }
    }
  }
}
