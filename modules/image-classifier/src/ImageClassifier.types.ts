// Ein einzelnes Klassifikations-Label mit Konfidenz (0-1), wie es das native
// Bilderkennungs-Framework liefert (Apple Vision auf iOS, ML Kit auf Android).
export interface ImageLabel {
  identifier: string;
  confidence: number;
}

// Ein einzelner, im Foto lokalisierter Gegenstand: Label + Konfidenz wie bei
// ImageLabel, zusätzlich seine Position und Größe im Foto - normalisiert
// (0-1), Ursprung oben links (x/y = Mittelpunkt der Begrenzung).
export interface ImageObjectLabel extends ImageLabel {
  x: number;
  y: number;
  width: number;
  height: number;
}
