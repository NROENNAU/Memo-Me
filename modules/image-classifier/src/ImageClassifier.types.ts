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
  // 'scene': Gesamtbild-Klassifikation (ggf. über Bildfenster lokalisiert).
  source: 'object' | 'scene';
  x: number;
  y: number;
  width: number;
  height: number;
}
