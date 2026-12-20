// Baut das Spielfeld für das Foto-Memory: pro Paar wird genau ein Foto der
// gewählten Quelle zweimal als Karte verwendet (klassisches Memory), statt
// wie beim früheren Pärchen-Quiz zwei verschiedene Fotos mit gemeinsamem
// Merkmal zu suchen - so lässt sich jede Fotoquelle nutzen, unabhängig davon,
// ob Ort/Personen-Tags vorhanden sind.
import { CandidatePhoto, listCandidatePhotos } from './mediaLibraryService';
import { PhotoSource } from '../types/PhotoSource';
import { shuffle } from './quizService';
import { spacing } from '../theme';

// Bewusst enger Abstand zwischen den Karten (statt spacing.sm) - bei einem
// dichten Raster wie 6x6 zählt jeder Pixel, um noch eine ordentliche
// Kartengröße zu erreichen (siehe MIN_CARD_SIZE). Wird sowohl beim Berechnen
// der wählbaren Rastergrößen (Spielauswahl) als auch beim Rendern des
// Spielfelds (PhotoMemoryBoard) verwendet, damit beide konsistent bleiben.
export const MEMORY_GRID_GAP = spacing.xs;
// Seitlicher Rand des Spielfelds auf dem Memory-Bildschirm - dieselbe
// Breite wird schon auf dem Spielauswahl-Bildschirm angenommen, damit die
// dort als "passend" angezeigten Rastergrößen auch wirklich passen.
export const BOARD_HORIZONTAL_PADDING = spacing.lg * 2;

export interface MemoryCardItem {
  id: string;
  uri: string;
  // Zwei Karten mit derselben pairId gehören zusammen.
  pairId: string;
}

// Nur quadratische, gerade Rastergrößen (damit sich das Foto-Set exakt in
// volle Paare aufteilen lässt) - von der kleinsten bis zur größtmöglichen
// spielbaren Größe. Die Spieler:in wählt daraus selbst auf dem
// Spielauswahl-Bildschirm (siehe getSelectableGridSizes), statt dass die App
// automatisch das größte Raster erzwingt.
export const CANDIDATE_GRID_SIZES = [2, 4, 6, 8];
// Unterhalb dieser Kantenlänge pro Karte wird ein Feld zu klein zum sicheren
// Antippen bzw. zum Erkennen des Fotos. Bewusst niedriger als der übliche
// MIN_TOUCH_TARGET (44) plus Puffer: ein Fehltipp deckt hier nur die falsche
// Karte auf statt eine andere Aktion auszulösen, daher verträgt das Raster
// etwas kleinere Felder zugunsten von mehr Fotos auf einen Blick.
export const MIN_CARD_SIZE = 52;
// Größtmögliches Raster (8x8 = 32 Paare) - mehr Fotos werden gar nicht erst geholt.
const MAX_GRID_SIZE = Math.max(...CANDIDATE_GRID_SIZES);
const MAX_PAIR_COUNT = (MAX_GRID_SIZE * MAX_GRID_SIZE) / 2;

// Holt einen Foto-Pool, groß genug für das größtmögliche Raster - Grundlage
// dafür, sowohl die tatsächlich verfügbare Fotoanzahl zu kennen (siehe
// chooseMemoryGridSize) als auch direkt daraus die Karten zu bauen.
export async function fetchMemoryPhotoPool(source: PhotoSource): Promise<CandidatePhoto[]> {
  return listCandidatePhotos(source, MAX_PAIR_COUNT);
}

// Liefert alle Rastergrößen, die sowohl auf den verfügbaren Platz passen als
// auch genug unterschiedliche Fotos haben - aufsteigend sortiert, damit sie
// sich direkt als Auswahl (klein bis groß) anzeigen lassen.
export function getSelectableGridSizes(
  availableWidth: number,
  gapSize: number,
  availablePhotoCount: number
): number[] {
  return CANDIDATE_GRID_SIZES.filter((gridSize) => {
    const pairCount = (gridSize * gridSize) / 2;
    if (pairCount > availablePhotoCount) return false;
    const cardSize = (availableWidth - (gridSize - 1) * gapSize) / gridSize;
    return cardSize >= MIN_CARD_SIZE;
  });
}

// Wählt die größte Rastergröße (Kanten NxN), die sowohl auf den verfügbaren
// Platz passt als auch genug unterschiedliche Fotos hat - Standardvorschlag
// ("so viele Bilder wie möglich"), von dem die Spieler:in auf dem
// Spielauswahl-Bildschirm abweichen kann. Gibt null zurück, wenn nicht
// einmal für die kleinste Größe (2x2) genug Fotos oder Platz da sind.
export function chooseMemoryGridSize(availableWidth: number, gapSize: number, availablePhotoCount: number): number | null {
  const selectable = getSelectableGridSizes(availableWidth, gapSize, availablePhotoCount);
  return selectable.length > 0 ? selectable[selectable.length - 1] : null;
}

// Baut aus einem schon geladenen Foto-Pool die gemischten Kartenpaare für
// die gegebene Rastergröße (siehe chooseMemoryGridSize).
export function buildMemoryCards(photoPool: CandidatePhoto[], gridSize: number): MemoryCardItem[] {
  const pairCount = (gridSize * gridSize) / 2;
  const chosen = shuffle(photoPool).slice(0, pairCount);

  const cards: MemoryCardItem[] = chosen.flatMap((photo) => [
    { id: `${photo.assetId}-a`, uri: photo.uri, pairId: photo.assetId },
    { id: `${photo.assetId}-b`, uri: photo.uri, pairId: photo.assetId },
  ]);

  return shuffle(cards);
}
