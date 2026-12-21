package expo.modules.imageclassifier

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.media.ExifInterface
import android.net.Uri
import com.google.android.gms.tasks.Tasks
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.label.ImageLabel
import com.google.mlkit.vision.label.ImageLabeler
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
// Für die Erkennung in detectObjects lohnt sich etwas mehr Auflösung - die
// Modelle skalieren ohnehin auf 448 bzw. 512 Pixel.
private const val MAX_OBJECT_DETECTION_DIMENSION = 640
// Höchstens so viele klar abgegrenzte Einzelobjekte pro Foto - die JS-Seite
// filtert davon nochmals nach Konfidenz.
private const val MAX_THINGS_PER_PHOTO = 10
// Grobe Vorfilterung direkt nach dem Modell - die eigentliche, strengere
// Schwelle wendet die JS-Seite an.
private const val THING_MIN_RAW_CONFIDENCE = 0.3f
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

// MARK: - TFLite-Modelle

// Ein mitgeliefertes TFLite-Modell, das beim ersten Zugriff einmalig aus den
// App-Assets geladen und danach wiederverwendet wird. Ein Interpreter ist
// nicht threadsicher, daher läuft jeder Aufruf unter einer Sperre.
private class TFLiteModel(private val assetName: String) {
  private val lock = Any()
  private var interpreter: Interpreter? = null
  private var loadAttempted = false

  private fun loadAssetBuffer(context: Context): ByteBuffer {
    val bytes = context.assets.open(assetName).use { it.readBytes() }
    val buffer = ByteBuffer.allocateDirect(bytes.size)
    buffer.order(ByteOrder.nativeOrder())
    buffer.put(bytes)
    buffer.rewind()
    return buffer
  }

  fun <T> run(context: Context, body: (Interpreter) -> T): T? = synchronized(lock) {
    if (!loadAttempted) {
      loadAttempted = true
      interpreter = try {
        Interpreter(loadAssetBuffer(context), Interpreter.Options().setNumThreads(2))
      } catch (error: Exception) {
        null
      }
    }
    val loaded = interpreter ?: return@synchronized null
    try {
      body(loaded)
    } catch (error: Exception) {
      null
    }
  }
}

// Skaliert das Foto auf size x size (gestreckt statt zugeschnitten, damit am
// Rand nichts verloren geht) und liefert die RGB-Werte zeilenweise von oben
// links - das Eingabeformat beider Modelle. offset wird von jedem Wert
// abgezogen (0 für uint8-Modelle, 128 für int8-Modelle).
private fun scaledPixels(bitmap: Bitmap, size: Int): IntArray {
  val resized = Bitmap.createScaledBitmap(bitmap, size, size, true)
  val pixels = IntArray(size * size)
  resized.getPixels(pixels, 0, size, 0, 0, size, size)
  if (resized !== bitmap) resized.recycle()
  return pixels
}

// Mittlere Farbe (RGB 0-255) an den gegebenen Pixelindizes - für
// Farbwörter ("der blaue Himmel").
private fun averageColor(pixels: IntArray, indices: List<Int>): List<Int>? {
  if (indices.isEmpty()) return null
  var red = 0L
  var green = 0L
  var blue = 0L
  for (index in indices) {
    val pixel = pixels[index]
    red += (pixel shr 16) and 0xFF
    green += (pixel shr 8) and 0xFF
    blue += pixel and 0xFF
  }
  return listOf(red, green, blue).map { Math.round(it.toDouble() / indices.size).toInt() }
}

// Stichproben im mittleren Teil einer Begrenzung (der Rand gehört oft
// schon zum Hintergrund).
private fun centerSamples(size: Int, xMin: Float, yMin: Float, xMax: Float, yMax: Float): List<Int> {
  val steps = 12
  val insetX = (xMax - xMin) * 0.3f
  val insetY = (yMax - yMin) * 0.3f
  val samples = mutableListOf<Int>()
  for (i in 0 until steps) {
    for (j in 0 until steps) {
      val x = xMin + insetX + (xMax - xMin - 2 * insetX) * (j + 0.5f) / steps
      val y = yMin + insetY + (yMax - yMin - 2 * insetY) * (i + 0.5f) / steps
      val row = (y * size).toInt().coerceIn(0, size - 1)
      val col = (x * size).toInt().coerceIn(0, size - 1)
      samples.add(row * size + col)
    }
  }
  return samples
}

private fun rgbBuffer(pixels: IntArray, size: Int, offset: Int): ByteBuffer {
  val buffer = ByteBuffer.allocateDirect(size * size * 3)
  buffer.order(ByteOrder.nativeOrder())
  for (pixel in pixels) {
    buffer.put((((pixel shr 16) and 0xFF) - offset).toByte())
    buffer.put((((pixel shr 8) and 0xFF) - offset).toByte())
    buffer.put(((pixel and 0xFF) - offset).toByte())
  }
  buffer.rewind()
  return buffer
}

// MARK: - "object": echte Objekterkennung mit Begrenzung

// Googles kostenloses EfficientDet-Lite2-Modell (COCO, 80 Klassen,
// Apache-2.0, ca. 7 MB) mit eingebauter Non-Maximum-Suppression.
private val objectDetectionModel = TFLiteModel("efficientdet_lite2.tflite")
private const val OBJECT_MODEL_INPUT_SIZE = 448
private const val OBJECT_MODEL_MAX_DETECTIONS = 25

@Volatile private var objectLabels: List<String>? = null

// 90 Zeilen, 0-basiert passend zum Klassenindex des Modells; "???" sind
// unbenutzte COCO-Plätze.
private fun objectLabelsFor(context: Context): List<String> {
  objectLabels?.let { return it }
  return try {
    context.assets.open("efficientdet_labels.txt").bufferedReader().readLines()
      .map { it.trim() }
      .also { objectLabels = it }
  } catch (error: Exception) {
    emptyList()
  }
}

// Ordnet die Ausgaben über ihren Namen zu, mit der üblichen Reihenfolge
// (Boxen, Klassen, Scores, Anzahl) als Rückfall.
private fun outputIndex(interpreter: Interpreter, name: String, fallback: Int): Int {
  for (index in 0 until interpreter.outputTensorCount) {
    if (interpreter.getOutputTensor(index).name() == name) return index
  }
  return fallback
}

private fun detectThings(context: Context, bitmap: Bitmap): List<Map<String, Any>> {
  val labels = objectLabelsFor(context)
  if (labels.isEmpty()) return emptyList()
  val pixels = scaledPixels(bitmap, OBJECT_MODEL_INPUT_SIZE)
  val input = rgbBuffer(pixels, OBJECT_MODEL_INPUT_SIZE, 0)

  val things = objectDetectionModel.run(context) { interpreter ->
    val boxes = Array(1) { Array(OBJECT_MODEL_MAX_DETECTIONS) { FloatArray(4) } }
    val classes = Array(1) { FloatArray(OBJECT_MODEL_MAX_DETECTIONS) }
    val scores = Array(1) { FloatArray(OBJECT_MODEL_MAX_DETECTIONS) }
    val count = FloatArray(1)
    val outputs = mutableMapOf<Int, Any>(
      outputIndex(interpreter, "StatefulPartitionedCall:3", 0) to boxes,
      outputIndex(interpreter, "StatefulPartitionedCall:2", 1) to classes,
      outputIndex(interpreter, "StatefulPartitionedCall:1", 2) to scores,
      outputIndex(interpreter, "StatefulPartitionedCall:0", 3) to count
    )
    interpreter.runForMultipleInputsOutputs(arrayOf<Any>(input), outputs)

    val results = mutableListOf<Map<String, Any>>()
    val detectionCount = count[0].toInt().coerceIn(0, OBJECT_MODEL_MAX_DETECTIONS)
    for (i in 0 until detectionCount) {
      val score = scores[0][i]
      if (score < THING_MIN_RAW_CONFIDENCE) continue
      val label = labels.getOrNull(classes[0][i].toInt()) ?: continue
      if (label.isEmpty() || label == "???") continue

      // [ymin, xmin, ymax, xmax], normalisiert, Ursprung oben links.
      val box = boxes[0][i]
      val yMin = box[0].coerceIn(0f, 1f)
      val xMin = box[1].coerceIn(0f, 1f)
      val yMax = box[2].coerceIn(0f, 1f)
      val xMax = box[3].coerceIn(0f, 1f)
      val width = xMax - xMin
      val height = yMax - yMin
      if (width <= 0f || height <= 0f) continue

      val thing = mutableMapOf<String, Any>(
        "identifier" to label,
        "confidence" to score.toDouble(),
        "source" to "object",
        "x" to (xMin + width / 2f).toDouble(),
        "y" to (yMin + height / 2f).toDouble(),
        "width" to width.toDouble(),
        "height" to height.toDouble()
      )
      averageColor(pixels, centerSamples(OBJECT_MODEL_INPUT_SIZE, xMin, yMin, xMax, yMax))?.let {
        thing["color"] = it
      }
      results.add(thing)
    }
    results
  } ?: emptyList()

  return things.sortedByDescending { it["confidence"] as Double }.take(MAX_THINGS_PER_PHOTO)
}

// MARK: - "segmentation": pixelgenaue Flächen (Himmel, Meer, Baum, ...)

// Googles kostenloses DeepLabV3+-Modell (MobileNet-EdgeTPUv2, ADE20K,
// Apache-2.0, ca. 4 MB). Es ordnet jedem Pixel eine von 32 Klassen zu - so
// sitzt "Himmel" garantiert im Himmel statt irgendwo im Foto.
private val segmentationModel = TFLiteModel("ade20k_segmentation.tflite")
private const val SEGMENTATION_INPUT_SIZE = 512
// Die Klassenkarte wird für die Auswertung auf dieses Raster verkleinert.
private const val SEGMENTATION_GRID_SIZE = 64
// Kleinere Flächen sind zu unsicher bzw. für einen Marker zu klein.
private const val SEGMENTATION_MIN_AREA_FRACTION = 0.03
// Passt um den Markerpunkt kein Kreis mit diesem Radius (in Fotobreiten),
// ist die Fläche zu schmal für einen Marker (z. B. ein dünner Streifen
// Himmel am oberen Rand) - das Wort erscheint dann unter dem Foto.
private const val SEGMENTATION_MIN_MARKER_RADIUS = 0.04

// Reihenfolge = Klassenindex des Modells (0 = Hintergrund/sonstiges).
private val SEGMENTATION_CLASS_NAMES = listOf(
  "background", "wall", "building", "sky", "floor", "tree", "ceiling", "road", "bed", "windowpane",
  "grass", "cabinet", "sidewalk", "person", "earth", "door", "table", "mountain", "plant", "curtain",
  "chair", "car", "water", "painting", "sofa", "shelf", "house", "sea", "mirror", "rug", "field",
  "armchair"
)

// Nur diese Klassen werden ausgewertet, ähnliche zu einer Fläche
// zusammengefasst. Bewusst weggelassen: Wand, Boden, Decke, Gemälde, Erde
// und Gehweg (draußen oft verwechselt, z. B. Wand für eine Stadt in der
// Ferne oder Gemälde für einen Bildschirm) sowie Person und Auto, die die
// Objekterkennung genauer findet.
private val SEGMENTATION_GROUPS = listOf(
  listOf("sky"), listOf("tree"), listOf("grass", "field"), listOf("mountain"),
  listOf("water", "sea"), listOf("road"), listOf("building", "house"), listOf("plant"),
  listOf("table"), listOf("chair", "armchair"), listOf("sofa"), listOf("bed"), listOf("curtain"),
  listOf("mirror"), listOf("rug"), listOf("shelf", "cabinet"), listOf("door"), listOf("windowpane")
)

private class SegmentRegion(
  val label: String,
  val areaFraction: Double,
  val x: Double,
  val y: Double,
  val inscribedRadius: Double,
  // Rasterzellen, die wirklich zur Fläche gehören (für ihre Farbe).
  val cells: List<Int>
)

// Lücken bis zu dieser Breite (in Rasterzellen) werden geschlossen - z. B.
// kahle Äste vor dem Himmel, die ihn sonst in viele kleine Stücke teilen.
private const val CLOSING_RADIUS = 2

// grow: Zelle wird gesetzt, wenn ein Nachbar (8er) gesetzt ist.
// sonst: Zelle bleibt nur, wenn alle Nachbarn im Raster gesetzt sind.
private fun morph(mask: BooleanArray, gridSize: Int, grow: Boolean): BooleanArray {
  val result = mask.copyOf()
  for (row in 0 until gridSize) {
    for (col in 0 until gridSize) {
      var any = false
      var all = true
      for (dy in -1..1) {
        for (dx in -1..1) {
          val r = row + dy
          val c = col + dx
          if (r < 0 || r >= gridSize || c < 0 || c >= gridSize) continue
          val value = mask[r * gridSize + c]
          any = any || value
          all = all && value
        }
      }
      result[row * gridSize + col] = if (grow) any else all
    }
  }
  return result
}

// Morphologisches Schließen (siehe RegionAnalysis.swift).
private fun closeMask(mask: BooleanArray, gridSize: Int): BooleanArray {
  var result = mask
  repeat(CLOSING_RADIUS) { result = morph(result, gridSize, true) }
  repeat(CLOSING_RADIUS) { result = morph(result, gridSize, false) }
  return BooleanArray(mask.size) { result[it] || mask[it] }
}

// Rechnet identisch zu RegionAnalysis.swift auf iOS.
private fun analyzeRegions(classMap: IntArray, gridSize: Int, minAreaFraction: Double): List<SegmentRegion> {
  val cellCount = gridSize * gridSize
  if (classMap.size != cellCount) return emptyList()
  val minCells = Math.ceil(minAreaFraction * cellCount).toInt()
  val regions = mutableListOf<SegmentRegion>()

  for (group in SEGMENTATION_GROUPS) {
    val classIds = group.map { SEGMENTATION_CLASS_NAMES.indexOf(it) }.filter { it >= 0 }.toSet()
    if (classIds.isEmpty()) continue
    val mask = BooleanArray(cellCount) { classMap[it] in classIds }
    if (mask.count { it } < minCells) continue
    val component = largestComponent(closeMask(mask, gridSize), gridSize) ?: continue
    // Nur Zellen, die wirklich zur Fläche gehören - die geschlossenen
    // Lücken (Äste usw.) zählen weder zur Größe noch zur Farbe.
    val ownCells = component.filter { mask[it] }
    if (ownCells.size < minCells) continue

    val inComponent = BooleanArray(cellCount)
    for (cell in component) inComponent[cell] = true
    var sumX = 0.0
    var sumY = 0.0
    val countsByClass = mutableMapOf<Int, Int>()
    for (cell in ownCells) {
      sumX += (cell % gridSize).toDouble()
      sumY += (cell / gridSize).toDouble()
      countsByClass[classMap[cell]] = (countsByClass[classMap[cell]] ?: 0) + 1
    }
    val centroidX = sumX / ownCells.size
    val centroidY = sumY / ownCells.size

    // Bei Gleichstand gewinnt die Klasse, die in der Gruppe zuerst steht.
    var labelId = -1
    var labelCount = -1
    for (name in group) {
      val id = SEGMENTATION_CLASS_NAMES.indexOf(name)
      if (id < 0) continue
      val count = countsByClass[id] ?: 0
      if (count > labelCount) {
        labelId = id
        labelCount = count
      }
    }

    // Der Marker sitzt am "tiefsten" Punkt der Fläche - dem Punkt mit dem
    // größten Abstand zu ihrem Rand (der Fotorand zählt als Rand). Bei
    // Gleichstand der Punkt am nächsten an ihrem Schwerpunkt.
    val distances = chamferDistances(inComponent, gridSize)
    var bestCell = ownCells[0]
    var bestDistance = -1
    var bestCentroidOffset = Double.MAX_VALUE
    for (cell in ownCells) {
      val distance = distances[cell]
      val dx = (cell % gridSize) - centroidX
      val dy = (cell / gridSize) - centroidY
      val centroidOffset = dx * dx + dy * dy
      if (distance > bestDistance || (distance == bestDistance && centroidOffset < bestCentroidOffset)) {
        bestCell = cell
        bestDistance = distance
        bestCentroidOffset = centroidOffset
      }
    }

    regions.add(
      SegmentRegion(
        label = SEGMENTATION_CLASS_NAMES[labelId],
        areaFraction = ownCells.size.toDouble() / cellCount,
        x = ((bestCell % gridSize) + 0.5) / gridSize,
        y = ((bestCell / gridSize) + 0.5) / gridSize,
        inscribedRadius = bestDistance / 3.0 / gridSize,
        cells = ownCells
      )
    )
  }

  return regions.sortedByDescending { it.areaFraction }
}

// Größte zusammenhängende Teilfläche (4er-Nachbarschaft).
private fun largestComponent(mask: BooleanArray, gridSize: Int): List<Int>? {
  val visited = BooleanArray(mask.size)
  var best: List<Int>? = null
  for (start in mask.indices) {
    if (!mask[start] || visited[start]) continue
    val cells = mutableListOf<Int>()
    val stack = ArrayDeque<Int>()
    stack.addLast(start)
    visited[start] = true
    while (stack.isNotEmpty()) {
      val cell = stack.removeLast()
      cells.add(cell)
      val row = cell / gridSize
      val col = cell % gridSize
      val neighbors = intArrayOf(
        if (row > 0) cell - gridSize else -1,
        if (row < gridSize - 1) cell + gridSize else -1,
        if (col > 0) cell - 1 else -1,
        if (col < gridSize - 1) cell + 1 else -1
      )
      for (neighbor in neighbors) {
        if (neighbor >= 0 && mask[neighbor] && !visited[neighbor]) {
          visited[neighbor] = true
          stack.addLast(neighbor)
        }
      }
    }
    if (cells.size > (best?.size ?: 0)) best = cells
  }
  return best
}

// Abstand jeder Zelle zur nächsten Zelle außerhalb der Maske (3-4-Chamfer,
// Zellen außerhalb des Rasters zählen als außerhalb), zwei Durchläufe.
private fun chamferDistances(mask: BooleanArray, gridSize: Int): IntArray {
  val infinity = Int.MAX_VALUE / 4
  val distances = IntArray(mask.size) { if (mask[it]) infinity else 0 }
  fun value(row: Int, col: Int): Int =
    if (row < 0 || row >= gridSize || col < 0 || col >= gridSize) 0 else distances[row * gridSize + col]

  for (row in 0 until gridSize) {
    for (col in 0 until gridSize) {
      val index = row * gridSize + col
      if (distances[index] == 0) continue
      distances[index] = minOf(
        distances[index],
        minOf(value(row, col - 1) + 3, value(row - 1, col) + 3),
        minOf(value(row - 1, col - 1) + 4, value(row - 1, col + 1) + 4)
      )
    }
  }
  for (row in gridSize - 1 downTo 0) {
    for (col in gridSize - 1 downTo 0) {
      val index = row * gridSize + col
      if (distances[index] == 0) continue
      distances[index] = minOf(
        distances[index],
        minOf(value(row, col + 1) + 3, value(row + 1, col) + 3),
        minOf(value(row + 1, col + 1) + 4, value(row + 1, col - 1) + 4)
      )
    }
  }
  return distances
}

// Pixel in der Mitte einer Rasterzelle (Index in den 512 x 512 Pixeln).
private fun cellPixelIndex(cell: Int): Int {
  val step = SEGMENTATION_INPUT_SIZE / SEGMENTATION_GRID_SIZE
  val pixelRow = (cell / SEGMENTATION_GRID_SIZE) * step + step / 2
  val pixelCol = (cell % SEGMENTATION_GRID_SIZE) * step + step / 2
  return pixelRow * SEGMENTATION_INPUT_SIZE + pixelCol
}

private fun detectSegments(context: Context, bitmap: Bitmap): List<Map<String, Any>> {
  // Modell erwartet int8: Pixelwert - 128.
  val pixels = scaledPixels(bitmap, SEGMENTATION_INPUT_SIZE)
  val input = rgbBuffer(pixels, SEGMENTATION_INPUT_SIZE, 128)

  val classMap = segmentationModel.run(context) { interpreter ->
    // Ausgabe: Klassenindex je Pixel (512 x 512, als Float).
    val output = ByteBuffer.allocateDirect(SEGMENTATION_INPUT_SIZE * SEGMENTATION_INPUT_SIZE * 4)
    output.order(ByteOrder.nativeOrder())
    interpreter.run(input, output)
    output.rewind()
    val classes = output.asFloatBuffer()

    IntArray(SEGMENTATION_GRID_SIZE * SEGMENTATION_GRID_SIZE) { cell ->
      classes.get(cellPixelIndex(cell)).toInt()
    }
  } ?: return emptyList()

  return analyzeRegions(classMap, SEGMENTATION_GRID_SIZE, SEGMENTATION_MIN_AREA_FRACTION).map { region ->
    // Fläche zu schmal für einen Marker: ohne Position melden.
    val size = if (region.inscribedRadius >= SEGMENTATION_MIN_MARKER_RADIUS) region.inscribedRadius * 2 else 0.0
    val segment = mutableMapOf<String, Any>(
      "identifier" to region.label,
      "confidence" to region.areaFraction,
      "source" to "segmentation",
      "x" to region.x,
      "y" to region.y,
      "width" to size,
      "height" to size
    )
    averageColor(pixels, region.cells.map { cellPixelIndex(it) })?.let { segment["color"] = it }
    segment
  }
}

// MARK: - "scene": Gesamtbild-Klassifikation

private fun labelBlocking(labeler: ImageLabeler, bitmap: Bitmap): List<ImageLabel> =
  Tasks.await(labeler.process(InputImage.fromBitmap(bitmap, 0)))

// Ergänzt Wörter, die weder Objekterkennung noch Segmentierung kennen
// (Strand, Sonnenuntergang, Blumen, ...). ML Kit sagt nur, DASS so etwas im
// Foto ist, nicht WO - daher ohne Position (width/height = 0); die JS-Seite
// bietet sie unter dem Foto an.
private fun detectSceneLabels(bitmap: Bitmap): List<Map<String, Any>> =
  labelBlocking(ImageLabeling.getClient(ImageLabelerOptions.DEFAULT_OPTIONS), bitmap)
    .sortedByDescending { it.confidence }
    .take(MAX_SCENE_LABEL_CANDIDATES)
    .map { label ->
      mapOf(
        "identifier" to label.text,
        "confidence" to label.confidence.toDouble(),
        "source" to "scene",
        "x" to 0.5,
        "y" to 0.5,
        "width" to 0.0,
        "height" to 0.0
      )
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

    // Findet mehrere, voneinander verschiedene Dinge im Foto - aus drei
    // Quellen, alle komplett auf dem Gerät:
    // 1) "object" - klar abgegrenzte Einzelobjekte (Person, Tier, Rucksack,
    //    Flasche, ...) mit echter Begrenzung (EfficientDet-Lite2).
    // 2) "segmentation" - Flächen (Himmel, Meer, Baum, Berg, Tisch, ...) mit
    //    einem Markerpunkt garantiert auf der Fläche (DeepLabV3+, ADE20K).
    // 3) "scene" - weitere Wörter aus ML Kits Gesamtbild-Klassifikation,
    //    ohne Position.
    // Reihenfolge: Objekte, Flächen, Szenen. Läuft auf Expos
    // Hintergrund-Thread, daher ist das blockierende Tasks.await zulässig.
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

      // Jede Quelle ist eine Ergänzung - schlägt eine fehl, trotzdem die
      // Treffer der anderen zurückgeben.
      val segmentResults = try {
        detectSegments(context, bitmap)
      } catch (error: Exception) {
        emptyList()
      }
      val sceneResults = try {
        detectSceneLabels(bitmap)
      } catch (error: Exception) {
        emptyList()
      }

      promise.resolve(thingResults + segmentResults + sceneResults)
    }
  }
}
