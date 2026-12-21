// Ein einzelnes Klassifikations-Label mit Konfidenz (0-1), wie es das native
// Bilderkennungs-Framework liefert (Apple Vision auf iOS, ML Kit auf Android).
export interface ImageLabel {
  identifier: string;
  confidence: number;
}

// Ein Treffer aus detectObjects: Label + Konfidenz wie bei ImageLabel,
// zusätzlich der Bereich im Foto - normalisiert (0-1), Ursprung oben links
// (x/y = Mittelpunkt). width/height = 0 bedeutet: Label ist nur im
// Gesamtbild erkennbar, eine Position wurde nicht gefunden.
export interface ImageObjectLabel extends ImageLabel {
  // 'object': echte Begrenzung aus dem Objekterkennungsmodell.
  // 'segmentation': Fläche aus der Pixel-Segmentierung; x/y liegt garantiert
  //   auf der Fläche, width/height = Durchmesser des größten Kreises um x/y,
  //   der noch ganz auf ihr liegt. confidence = Flächenanteil am Foto.
  // 'scene': Gesamtbild-Klassifikation ohne verlässliche Position.
  source: 'object' | 'segmentation' | 'scene';
  x: number;
  y: number;
  width: number;
  height: number;
  // Mittlere Farbe [r, g, b] (0-255) des Bereichs; fehlt bei älteren
  // App-Versionen und bei Szenen-Labels.
  color?: number[];
}
