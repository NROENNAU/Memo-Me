import ImageClassifierModule from './ImageClassifierModule';
import { ImageLabel, ImageObjectLabel } from './ImageClassifier.types';

export { ImageLabel, ImageObjectLabel };

// Klassifiziert ein einzelnes Foto komplett auf dem Gerät (Apple Vision auf
// iOS, Google ML Kit Image Labeling auf Android - beide ohne Cloud-Zugriff,
// ohne eigenes Modell). `localUri` muss ein lokal lesbarer Dateipfad sein
// (z. B. `file://...`), keine `ph://`-Referenz.
export async function classifyImage(localUri: string): Promise<ImageLabel[]> {
  return ImageClassifierModule.classifyImage(localUri);
}

// Findet einzelne Gegenstände im Foto samt ihrer Position/Größe (normalisiert
// 0-1, Ursprung oben links) - auf iOS über Apples Salienz-Erkennung, auf
// Android über ML Kits Objekterkennung, jeweils gefolgt von einer
// Klassifikation des zugeschnittenen Bildausschnitts. Ebenfalls komplett
// on-device, kein eigenes mitgeliefertes Modell, kein Netzwerkzugriff.
export async function detectObjects(localUri: string): Promise<ImageObjectLabel[]> {
  return ImageClassifierModule.detectObjects(localUri);
}
