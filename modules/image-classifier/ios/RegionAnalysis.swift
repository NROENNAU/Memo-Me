import Foundation

// Ein zusammenhängender Bildbereich einer Segmentierungsklasse (z. B. der
// Himmel oder das Meer) mit dem Punkt, an dem ihr Marker sitzt.
struct SegmentRegion {
  let label: String
  // Anteil des Bereichs am ganzen Foto (0-1).
  let areaFraction: Double
  // Markerposition, normalisiert (0-1), Ursprung oben links.
  let x: Double
  let y: Double
  // Radius des größten Kreises, der um (x, y) noch ganz im Bereich liegt -
  // normalisiert auf die Fotobreite bzw. -höhe.
  let inscribedRadius: Double
  // Rasterzellen, die wirklich zur Fläche gehören (für ihre Farbe).
  let cells: [Int]
}

// Reine Rechenlogik ohne Abhängigkeit von Vision/TFLite, damit sie sich
// isoliert prüfen lässt. Die Android-Seite (ImageClassifierModule.kt,
// analyzeRegions) rechnet identisch.
enum RegionAnalysis {
  // Gewichte der 3-4-Chamfer-Distanz: gerader Schritt 3, diagonaler Schritt 4.
  private static let straightStep = 3
  private static let diagonalStep = 4
  // Lücken bis zu dieser Breite (in Rasterzellen) werden geschlossen - z. B.
  // kahle Äste vor dem Himmel, die ihn sonst in viele kleine Stücke teilen.
  private static let closingRadius = 2

  // classMap: Klassenindex je Rasterzelle, zeilenweise von oben links,
  // gridSize x gridSize Zellen. groups: Klassen, die zu einer Fläche
  // zusammengefasst werden (z. B. "water" + "sea"); das Label einer Fläche
  // ist die Klasse mit dem größten Anteil daran.
  static func analyze(
    classMap: [Int],
    gridSize: Int,
    classNames: [String],
    groups: [[String]],
    minAreaFraction: Double
  ) -> [SegmentRegion] {
    let cellCount = gridSize * gridSize
    guard classMap.count == cellCount else { return [] }
    let minCells = Int((minAreaFraction * Double(cellCount)).rounded(.up))
    var regions: [SegmentRegion] = []

    for group in groups {
      let classIds = Set(group.compactMap { classNames.firstIndex(of: $0) })
      if classIds.isEmpty { continue }
      let mask = classMap.map { classIds.contains($0) }
      if mask.filter({ $0 }).count < minCells { continue }
      let closedMask = close(mask: mask, gridSize: gridSize)
      guard let component = largestComponent(mask: closedMask, gridSize: gridSize) else { continue }
      // Nur Zellen, die wirklich zur Fläche gehören - die geschlossenen
      // Lücken (Äste usw.) zählen weder zur Größe noch zur Farbe.
      let ownCells = component.filter { mask[$0] }
      guard ownCells.count >= minCells else { continue }

      var inComponent = [Bool](repeating: false, count: cellCount)
      for cell in component {
        inComponent[cell] = true
      }
      var sumX = 0.0
      var sumY = 0.0
      var countsByClass: [Int: Int] = [:]
      for cell in ownCells {
        sumX += Double(cell % gridSize)
        sumY += Double(cell / gridSize)
        countsByClass[classMap[cell], default: 0] += 1
      }
      let centroidX = sumX / Double(ownCells.count)
      let centroidY = sumY / Double(ownCells.count)

      // Bei Gleichstand gewinnt die Klasse, die in der Gruppe zuerst steht.
      var labelId = -1
      var labelCount = -1
      for name in group {
        guard let id = classNames.firstIndex(of: name) else { continue }
        let count = countsByClass[id] ?? 0
        if count > labelCount {
          labelId = id
          labelCount = count
        }
      }

      // Der Marker sitzt am "tiefsten" Punkt der Fläche - dem Punkt mit dem
      // größten Abstand zu ihrem Rand (der Fotorand zählt als Rand). So
      // landet er garantiert auf der Fläche und nicht auf einem Gegenstand
      // davor, auch wenn die Fläche gebogen oder gelöchert ist. Bei
      // Gleichstand der Punkt, der am nächsten an ihrem Schwerpunkt liegt.
      let distances = chamferDistances(mask: inComponent, gridSize: gridSize)
      var bestCell = ownCells[0]
      var bestDistance = -1
      var bestCentroidOffset = Double.greatestFiniteMagnitude
      for cell in ownCells {
        let distance = distances[cell]
        let dx = Double(cell % gridSize) - centroidX
        let dy = Double(cell / gridSize) - centroidY
        let centroidOffset = dx * dx + dy * dy
        if distance > bestDistance || (distance == bestDistance && centroidOffset < bestCentroidOffset) {
          bestCell = cell
          bestDistance = distance
          bestCentroidOffset = centroidOffset
        }
      }

      regions.append(
        SegmentRegion(
          label: classNames[labelId],
          areaFraction: Double(ownCells.count) / Double(cellCount),
          x: (Double(bestCell % gridSize) + 0.5) / Double(gridSize),
          y: (Double(bestCell / gridSize) + 0.5) / Double(gridSize),
          inscribedRadius: Double(bestDistance) / Double(straightStep) / Double(gridSize),
          cells: ownCells
        )
      )
    }

    return regions.sorted { $0.areaFraction > $1.areaFraction }
  }

  // Morphologisches Schließen: erst ausdehnen, dann wieder schrumpfen. Zellen
  // außerhalb des Rasters zählen beim Schrumpfen als Teil der Maske, damit
  // Flächen am Fotorand (Himmel oben) nicht angefressen werden.
  private static func close(mask: [Bool], gridSize: Int) -> [Bool] {
    var result = mask
    for _ in 0..<closingRadius {
      result = morph(result, gridSize: gridSize, grow: true)
    }
    for _ in 0..<closingRadius {
      result = morph(result, gridSize: gridSize, grow: false)
    }
    return zip(result, mask).map { $0 || $1 }
  }

  // grow: Zelle wird gesetzt, wenn ein Nachbar (8er) gesetzt ist.
  // sonst: Zelle bleibt nur, wenn alle Nachbarn im Raster gesetzt sind.
  private static func morph(_ mask: [Bool], gridSize: Int, grow: Bool) -> [Bool] {
    var result = mask
    for row in 0..<gridSize {
      for col in 0..<gridSize {
        var any = false
        var all = true
        for dy in -1...1 {
          for dx in -1...1 {
            let r = row + dy
            let c = col + dx
            guard r >= 0, r < gridSize, c >= 0, c < gridSize else { continue }
            let value = mask[r * gridSize + c]
            any = any || value
            all = all && value
          }
        }
        result[row * gridSize + col] = grow ? any : all
      }
    }
    return result
  }

  // Größte zusammenhängende Teilfläche (4er-Nachbarschaft) - verstreute
  // Einzelstücke derselben Klasse würden den Marker sonst irgendwo
  // dazwischen landen lassen.
  private static func largestComponent(mask: [Bool], gridSize: Int) -> [Int]? {
    var visited = [Bool](repeating: false, count: mask.count)
    var best: [Int]? = nil

    for start in 0..<mask.count where mask[start] && !visited[start] {
      var cells: [Int] = []
      var stack = [start]
      visited[start] = true
      while let cell = stack.popLast() {
        cells.append(cell)
        let row = cell / gridSize
        let col = cell % gridSize
        let neighbors = [
          row > 0 ? cell - gridSize : -1,
          row < gridSize - 1 ? cell + gridSize : -1,
          col > 0 ? cell - 1 : -1,
          col < gridSize - 1 ? cell + 1 : -1,
        ]
        for neighbor in neighbors where neighbor >= 0 && mask[neighbor] && !visited[neighbor] {
          visited[neighbor] = true
          stack.append(neighbor)
        }
      }
      if cells.count > (best?.count ?? 0) {
        best = cells
      }
    }
    return best
  }

  // Abstand jeder Zelle zur nächsten Zelle außerhalb der Maske (Zellen
  // außerhalb des Rasters zählen als außerhalb), zwei Durchläufe.
  private static func chamferDistances(mask: [Bool], gridSize: Int) -> [Int] {
    let infinity = Int.max / 4
    var distances = mask.map { $0 ? infinity : 0 }

    func value(_ row: Int, _ col: Int) -> Int {
      guard row >= 0, row < gridSize, col >= 0, col < gridSize else { return 0 }
      return distances[row * gridSize + col]
    }

    for row in 0..<gridSize {
      for col in 0..<gridSize {
        let index = row * gridSize + col
        guard distances[index] > 0 else { continue }
        distances[index] = min(
          distances[index],
          value(row, col - 1) + straightStep,
          value(row - 1, col) + straightStep,
          value(row - 1, col - 1) + diagonalStep,
          value(row - 1, col + 1) + diagonalStep
        )
      }
    }
    for row in stride(from: gridSize - 1, through: 0, by: -1) {
      for col in stride(from: gridSize - 1, through: 0, by: -1) {
        let index = row * gridSize + col
        guard distances[index] > 0 else { continue }
        distances[index] = min(
          distances[index],
          value(row, col + 1) + straightStep,
          value(row + 1, col) + straightStep,
          value(row + 1, col + 1) + diagonalStep,
          value(row + 1, col - 1) + diagonalStep
        )
      }
    }
    return distances
  }
}
