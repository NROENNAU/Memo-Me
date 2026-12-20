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
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.Promise
import java.nio.ByteBuffer
import java.nio.ByteOrder
import org.tensorflow.lite.Interpreter

// Die Bilderkennung braucht kein hochauflösendes Foto - ein kleines
// Vorschaubild reicht für die Klassifikation. Fotos in voller Auflösung zu
// dekodieren war der eigentliche Flaschenhals beim Laden einer Quizrunde,
// gerade bei "Eigene Auswahl" mit ihrem großen Fotopool.
private const val MAX_THUMBNAIL_DIMENSION = 320
// Für die Objekterkennung (siehe detectObjects) lohnt sich etwas mehr
// Auflösung, damit kleinere Gegenstände im Foto nicht untergehen.
private const val MAX_OBJECT_DETECTION_DIMENSION = 640
// Eingabegröße des Objekterkennungsmodells (fest, siehe detect.tflite).
private const val THING_MODEL_INPUT_SIZE = 300
// Höchstens so viele Detektionen liefert das Modell pro Aufruf (fest im
// Modell einprogrammiert, siehe TFLite_Detection_PostProcess).
private const val THING_MODEL_MAX_DETECTIONS = 10
// Grobe Vorfilterung direkt nach dem Modell - die eigentliche, strengere
// Schwelle wendet die JS-Seite an.
private const val THING_MIN_RAW_CONFIDENCE = 0.3f
// Höchstens so viele klar abgegrenzte Einzelobjekte pro Foto - mehr würden
// ohnehin unübersichtlich.
private const val MAX_THINGS_PER_PHOTO = 6
// Höchstens so viele Szenen-Label-Kandidaten aus der Gesamtbild-
// Klassifikation - die JS-Seite matcht diese gegen das Vokabular und
// verwirft den Großteil ohnehin wieder.
private const val MAX_SCENE_LABEL_CANDIDATES = 15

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

// MARK: - "thing": echte Objekterkennung mit Begrenzung

// Googles/TensorFlows offizielles, kostenloses COCO-SSD-MobileNetV1-Modell
// (quantisiert, 90 Klassen inkl. ein paar reservierter Platzhalter, ca.
// 4 MB) - wird einmalig aus den App-Assets geladen und danach für die
// Lebensdauer des Prozesses wiederverwendet.
private object ObjectDetectionModel {
  private const val MODEL_ASSET = "detect.tflite"
  private const val LABELMAP_ASSET = "labelmap.txt"
  private val lock = Any()

  @Volatile private var interpreter: Interpreter? = null
  @Volatile private var interpreterLoadAttempted = false
  @Volatile private var labels: List<String>? = null

  private fun loadAssetBuffer(context: Context, assetName: String): ByteBuffer {
    val bytes = context.assets.open(assetName).use { it.readBytes() }
    val buffer = ByteBuffer.allocateDirect(bytes.size)
    buffer.order(ByteOrder.nativeOrder())
    buffer.put(bytes)
    buffer.rewind()
    return buffer
  }

  fun interpreterFor(context: Context): Interpreter? {
    interpreter?.let { return it }
    synchronized(lock) {
      interpreter?.let { return it }
      if (interpreterLoadAttempted) return null
      interpreterLoadAttempted = true
      return try {
        val modelBuffer = loadAssetBuffer(context, MODEL_ASSET)
        Interpreter(modelBuffer).also { interpreter = it }
      } catch (error: Exception) {
        null
      }
    }
  }

  fun labelsFor(context: Context): List<String>? {
    labels?.let { return it }
    synchronized(lock) {
      labels?.let { return it }
      return try {
        context.assets.open(LABELMAP_ASSET).bufferedReader().readLines().also { labels = it }
      } catch (error: Exception) {
        null
      }
    }
  }
}

private fun detectThings(context: Context, bitmap: Bitmap): List<Map<String, Any>> {
  val interpreter = ObjectDetectionModel.interpreterFor(context) ?: return emptyList()
  val labels = ObjectDetectionModel.labelsFor(context) ?: return emptyList()

  // Modell erwartet ein quadratisches 300x300-Eingabebild - bewusst per
  // direktem Strecken statt Zuschneiden, damit kein Bildinhalt an den
  // Rändern verloren geht (entspricht .scaleFill auf iOS).
  val resized = Bitmap.createScaledBitmap(
    bitmap, THING_MODEL_INPUT_SIZE, THING_MODEL_INPUT_SIZE, true
  )

  val inputBuffer = ByteBuffer.allocateDirect(THING_MODEL_INPUT_SIZE * THING_MODEL_INPUT_SIZE * 3)
  inputBuffer.order(ByteOrder.nativeOrder())
  val pixels = IntArray(THING_MODEL_INPUT_SIZE * THING_MODEL_INPUT_SIZE)
  resized.getPixels(
    pixels, 0, THING_MODEL_INPUT_SIZE, 0, 0, THING_MODEL_INPUT_SIZE, THING_MODEL_INPUT_SIZE
  )
  for (pixel in pixels) {
    inputBuffer.put(((pixel shr 16) and 0xFF).toByte())
    inputBuffer.put(((pixel shr 8) and 0xFF).toByte())
    inputBuffer.put((pixel and 0xFF).toByte())
  }
  inputBuffer.rewind()
  if (resized !== bitmap) resized.recycle()

  val outputLocations = Array(1) { Array(THING_MODEL_MAX_DETECTIONS) { FloatArray(4) } }
  val outputClasses = Array(1) { FloatArray(THING_MODEL_MAX_DETECTIONS) }
  val outputScores = Array(1) { FloatArray(THING_MODEL_MAX_DETECTIONS) }
  val numDetections = FloatArray(1)
  val outputs = mutableMapOf<Int, Any>(
    0 to outputLocations,
    1 to outputClasses,
    2 to outputScores,
    3 to numDetections
  )

  return try {
    interpreter.runForMultipleInputsOutputs(arrayOf<Any>(inputBuffer), outputs)

    val detectionCount = numDetections[0].toInt().coerceIn(0, THING_MODEL_MAX_DETECTIONS)
    val results = mutableListOf<Map<String, Any>>()

    for (i in 0 until detectionCount) {
      val score = outputScores[0][i]
      if (score < THING_MIN_RAW_CONFIDENCE) continue

      // labelmap.txt ist 1-indexiert mit einem führenden "???"-Platzhalter
      // (Hintergrund) in Zeile 1 - der vom Modell gelieferte Klassenindex
      // ist 0-basiert und bezieht sich auf die Zeilen danach.
      val labelIndex = outputClasses[0][i].toInt() + 1
      val label = labels.getOrNull(labelIndex)?.takeIf { it != "???" } ?: continue

      // Modell-Konvention: [ymin, xmin, ymax, xmax], normalisiert 0-1,
      // Ursprung oben links (entspricht schon der RN-Konvention).
      val box = outputLocations[0][i]
      val yMin = box[0].coerceIn(0f, 1f)
      val xMin = box[1].coerceIn(0f, 1f)
      val yMax = box[2].coerceIn(0f, 1f)
      val xMax = box[3].coerceIn(0f, 1f)
      val width = (xMax - xMin).coerceAtLeast(0f)
      val height = (yMax - yMin).coerceAtLeast(0f)
      if (width <= 0f || height <= 0f) continue

      results.add(
        mapOf(
          "identifier" to label,
          "confidence" to score,
          "x" to (xMin + width / 2f),
          "y" to (yMin + height / 2f),
          "width" to width,
          "height" to height
        )
      )
    }

    results.sortedByDescending { it["confidence"] as Float }.take(MAX_THINGS_PER_PHOTO)
  } catch (error: Exception) {
    emptyList()
  }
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

    // Findet mehrere, voneinander verschiedene Dinge im Foto - kombiniert
    // zwei grundverschiedene Quellen, je nach Art des Treffers:
    // 1) "thing" - klar abgegrenzte Einzelobjekte (Person, Tier, Fahrzeug,
    //    Rucksack, Flasche, ...) über ein echtes, mitgeliefertes
    //    Objekterkennungsmodell (TensorFlows COCO-SSD-MobileNetV1).
    //    Liefert eine echte, zum Objekt passende Begrenzung.
    // 2) "scene" - große Szenenbestandteile ohne harte Kontur (Himmel,
    //    Wasser, Berge, Wald, ...), für die es bewusst keine erfundene
    //    Position gibt - stattdessen mehrere Top-Labels der normalen
    //    Gesamtbild-Klassifikation (wie classifyImage).
    // Die Unterscheidung "thing" vs. "scene" trifft erst das Vokabular auf
    // der JS-Seite (jeder Eintrag trägt dort selbst sein `kind`) - hier
    // werden einfach beide Quellen zusammen zurückgegeben.
    AsyncFunction("detectObjects") { localUri: String, promise: Promise ->
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()

      val bitmap = try {
        loadBitmap(context, localUri, MAX_OBJECT_DETECTION_DIMENSION)
      } catch (error: Exception) {
        promise.reject("ERR_IMAGE_LOAD", "Could not load image at $localUri", error)
        return@AsyncFunction
      }

      val thingResults = try {
        detectThings(context, bitmap)
      } catch (error: Exception) {
        emptyList()
      }

      val labeler = ImageLabeling.getClient(ImageLabelerOptions.DEFAULT_OPTIONS)
      labeler.process(InputImage.fromBitmap(bitmap, 0))
        .addOnSuccessListener { labels ->
          val sceneResults = labels.take(MAX_SCENE_LABEL_CANDIDATES).map { label ->
            mapOf(
              "identifier" to label.text,
              "confidence" to label.confidence,
              "x" to 0.5f,
              "y" to 0.5f,
              "width" to 0f,
              "height" to 0f
            )
          }
          promise.resolve(thingResults + sceneResults)
        }
        .addOnFailureListener {
          // Szenen-Labels sind nur eine Ergänzung - wenn sie fehlschlagen,
          // trotzdem die echten Objekttreffer zurückgeben.
          promise.resolve(thingResults)
        }
    }
  }
}
