// Kernlogik des Sprachmodus: aus den on-device erkannten Bild-Labels werden
// lernbare Wörter, diese werden auf dem Gerät übersetzt, vorgelesen und zu
// Beispielsätzen und Lerngeschichten weiterverarbeitet. Keine Server, keine Kosten.
import * as Speech from 'expo-speech';
import { ImageLabel } from '../modules/image-classifier/src';
import {
  generateStory,
  generateWordCard,
  getModelAvailability,
  getTranslationStatus,
  ModelAvailability,
  translate,
  TranslationStatus,
  transliterate,
} from '../modules/language-ai/src';
import { CandidatePhoto, resolvePhotoDetails } from './mediaLibraryService';
import { classifyPhoto, isJunkLabels, isLikelyScreenshot } from './junkPhotoFilter';
import { reverseGeocode } from './locationService';
import { upsertPhoto } from '../db/photoRepository';
import { getMemoryForPhoto } from '../db/memoryRepository';
import {
  findVocabulary,
  linkVocabularyToPhoto,
  saveExample,
  StoryLine,
  StoryPhotoCandidate,
  upsertVocabulary,
} from '../db/vocabularyRepository';
import { LanguageCode, LEARNING_LANGUAGES, NATIVE_LANGUAGE, SOURCE_LANGUAGE } from './languageConfig';

// --- Wörter aus Bild-Labels ------------------------------------------------

// Apple Vision liefert eine Begriffs-Hierarchie (z. B. "dog", "canine",
// "mammal", "animal"). Oberbegriffe und abstrakte Kategorien sind zum Lernen
// wenig hilfreich und werden aussortiert.
const ABSTRACT_LABELS = new Set([
  'adult',
  'animal',
  'apparel',
  'art',
  'blue_sky',
  'burnt',
  'canine',
  'child',
  'clothing',
  'conveyance',
  'consumer_electronics',
  'decoration',
  'document',
  'feline',
  'food',
  'foliage',
  'furniture',
  'games',
  'housewares',
  'illustrations',
  'indoor',
  'land',
  'liquid',
  'machine',
  'mammal',
  'material',
  'music',
  'outdoor',
  'people',
  'plant',
  'portrait',
  'recreation',
  'room',
  'screenshot',
  'selfie',
  'sport',
  'structure',
  'textile',
  'tool',
  'vehicle',
  'water_body',
  'wood_processed',
]);
// Einige Oberbegriffe sind trotzdem gute Grundwörter, wenn Vision sich sehr
// sicher ist und nichts Konkreteres erkannt hat - die bleiben dann erhalten.
const ABSTRACT_BUT_OK_WHEN_CONFIDENT = new Set(['food', 'plant', 'furniture', 'vehicle', 'tool']);

const MIN_LABEL_CONFIDENCE = 0.3;
const HIGH_CONFIDENCE = 0.75;
export const MAX_WORDS_PER_PHOTO = 5;

function normalizeLabel(identifier: string): string {
  return identifier.replace(/_/g, ' ').trim().toLowerCase();
}

// Wählt aus den erkannten Labels die (bis zu fünf) besten lernbaren Wörter.
export function extractWordCandidates(labels: ImageLabel[], max = MAX_WORDS_PER_PHOTO): string[] {
  const words: string[] = [];
  for (const label of labels) {
    if (label.confidence < MIN_LABEL_CONFIDENCE) continue;
    const id = label.identifier.toLowerCase();
    const isAbstract = ABSTRACT_LABELS.has(id);
    if (isAbstract && !(ABSTRACT_BUT_OK_WHEN_CONFIDENT.has(id) && label.confidence >= HIGH_CONFIDENCE)) continue;
    const word = normalizeLabel(id);
    if (!word || words.includes(word)) continue;
    words.push(word);
    if (words.length >= max) break;
  }
  return words;
}

// --- Bereitschaft (KI & Sprachpakete) --------------------------------------

export interface LanguageReadiness {
  model: ModelAvailability;
  // Englisch -> Deutsch (für Bedeutungen)
  toGerman: TranslationStatus;
  // Englisch -> Zielsprache (bei Englisch selbst nicht nötig)
  toTarget: TranslationStatus;
}

export async function checkReadiness(language: LanguageCode): Promise<LanguageReadiness> {
  const [model, toGerman, toTarget] = await Promise.all([
    getModelAvailability(),
    getTranslationStatus(SOURCE_LANGUAGE, NATIVE_LANGUAGE),
    language === SOURCE_LANGUAGE
      ? Promise.resolve<TranslationStatus>('installed')
      : getTranslationStatus(SOURCE_LANGUAGE, language),
  ]);
  return { model, toGerman, toTarget };
}

export function translationsReady(readiness: LanguageReadiness): boolean {
  return readiness.toGerman === 'installed' && readiness.toTarget === 'installed';
}

export function describeModelAvailability(model: ModelAvailability): string | null {
  switch (model) {
    case 'available':
      return null;
    case 'appleIntelligenceNotEnabled':
      return 'Apple Intelligence ist ausgeschaltet. Aktiviere es unter Einstellungen → Apple Intelligence & Siri, damit Beispielsätze und Geschichten entstehen.';
    case 'modelNotReady':
      return 'Apple Intelligence wird gerade noch geladen. Beispielsätze und Geschichten gehen, sobald der Download fertig ist.';
    case 'deviceNotEligible':
      return 'Dieses Gerät unterstützt Apple Intelligence nicht. Wörter, Übersetzung und Quiz funktionieren trotzdem.';
    default:
      return 'Apple Intelligence ist hier nicht verfügbar. Wörter, Übersetzung und Quiz funktionieren trotzdem.';
  }
}

// --- Wörter übersetzen -----------------------------------------------------

export interface WordEntry {
  wordEn: string;
  word: string;
  transliteration: string | null;
  meaningDe: string | null;
  vocabularyId: number | null;
}

function cleanTranslation(text: string): string {
  return text.trim().replace(/[.!?]+$/, '');
}

// Übersetzt eine Liste englischer Wörter in die Zielsprache und ins Deutsche.
// Bereits gespeicherte Wörter werden aus dem Wortbuch genommen statt neu
// übersetzt. Wirft einen Fehler, wenn die Sprachpakete fehlen.
export async function translateWords(wordsEn: string[], language: LanguageCode): Promise<WordEntry[]> {
  const known = await Promise.all(wordsEn.map((word) => findVocabulary(language, word)));
  const missing = wordsEn.filter((_, index) => !known[index]);

  // "the dog" statt "dog" liefert im Deutschen gleich den Artikel mit ("der Hund").
  const [german, target] = await Promise.all([
    translate(
      missing.map((word) => `the ${word}`),
      SOURCE_LANGUAGE,
      NATIVE_LANGUAGE
    ),
    language === SOURCE_LANGUAGE ? Promise.resolve(missing) : translate(missing, SOURCE_LANGUAGE, language),
  ]);

  const usesTransliteration = LEARNING_LANGUAGES[language].usesTransliteration;
  const translated = new Map<string, WordEntry>();
  missing.forEach((wordEn, index) => {
    const word = cleanTranslation(target[index] ?? wordEn);
    translated.set(wordEn, {
      wordEn,
      word,
      transliteration: usesTransliteration ? transliterate(word) : null,
      meaningDe: cleanTranslation(german[index] ?? ''),
      vocabularyId: null,
    });
  });

  return wordsEn.map((wordEn, index) => {
    const vocab = known[index];
    if (vocab) {
      return {
        wordEn,
        word: vocab.word,
        transliteration: vocab.transliteration,
        meaningDe: vocab.meaningDe,
        vocabularyId: vocab.id,
      };
    }
    return translated.get(wordEn)!;
  });
}

// --- Fotos für den Entdecken-Modus ----------------------------------------

export interface DiscoveryPhoto {
  fotoId: number;
  assetId: string;
  // Anzeigbarer Mediathek-Pfad (stabil, z. B. ph://... auf iOS)
  photoUri: string;
  wordsEn: string[];
}

// Bereitet ein Foto vor: Datenbank-Eintrag, on-device Bilderkennung (mit
// Cache) und Wortauswahl. Gibt null zurück, wenn das Foto ungeeignet ist
// (Screenshot, Beleg, keine erkennbaren Dinge).
export async function prepareDiscoveryPhoto(candidate: CandidatePhoto): Promise<DiscoveryPhoto | null> {
  if (isLikelyScreenshot(candidate)) return null;
  const details = await resolvePhotoDetails(candidate);
  const fotoId = await upsertPhoto(details);
  const labels = await classifyPhoto(fotoId, details.uri);
  if (labels.length === 0 || isJunkLabels(labels)) return null;
  const wordsEn = extractWordCandidates(labels);
  if (wordsEn.length === 0) return null;
  return { fotoId, assetId: candidate.assetId, photoUri: candidate.uri, wordsEn };
}

// Speichert ein Wort im Wortbuch und verknüpft es mit dem Foto.
export async function saveWordFromPhoto(entry: WordEntry, language: LanguageCode, photo: DiscoveryPhoto): Promise<number> {
  const vocabularyId = await upsertVocabulary({
    language,
    wordEn: entry.wordEn,
    word: entry.word,
    transliteration: entry.transliteration,
    meaningDe: entry.meaningDe,
  });
  await linkVocabularyToPhoto(vocabularyId, photo.fotoId, photo.assetId, photo.photoUri);
  return vocabularyId;
}

// --- Beispielsätze ---------------------------------------------------------

export interface ExampleSentence {
  example: string;
  exampleDe: string | null;
  transliteration: string | null;
}

// Erzeugt per On-Device-KI einen einfachen englischen Beispielsatz und
// übersetzt ihn in die Zielsprache und ins Deutsche. Die KI schreibt bewusst
// Englisch, weil Apple Intelligence nicht alle Lernsprachen (z. B. Russisch)
// selbst beherrscht - die Übersetzung übernimmt Apple Übersetzen.
export async function createExampleSentence(wordEn: string, language: LanguageCode): Promise<ExampleSentence> {
  const card = await generateWordCard(wordEn);
  const exampleEn = card.exampleSentence.trim();
  const [target, german] = await Promise.all([
    language === SOURCE_LANGUAGE ? Promise.resolve([exampleEn]) : translate([exampleEn], SOURCE_LANGUAGE, language),
    translate([exampleEn], SOURCE_LANGUAGE, NATIVE_LANGUAGE),
  ]);
  const example = target[0] ?? exampleEn;
  return {
    example,
    exampleDe: german[0] ?? null,
    transliteration: LEARNING_LANGUAGES[language].usesTransliteration ? transliterate(example) : null,
  };
}

export async function createAndSaveExample(
  vocabularyId: number,
  wordEn: string,
  language: LanguageCode
): Promise<ExampleSentence> {
  const sentence = await createExampleSentence(wordEn, language);
  await saveExample(vocabularyId, sentence.example, sentence.exampleDe);
  return sentence;
}

// --- Sprachausgabe ---------------------------------------------------------

export function speak(text: string, language: LanguageCode, slow = false): void {
  Speech.stop();
  Speech.speak(text, { language: LEARNING_LANGUAGES[language].speechLanguage, rate: slow ? 0.6 : 0.9 });
}

// --- Lerngeschichten -------------------------------------------------------

const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function parseCoordinates(location: string | null): { latitude: number; longitude: number } | null {
  if (!location) return null;
  const [lat, lon] = location.split(',').map(Number);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return { latitude: lat, longitude: lon };
}

export interface GeneratedStory {
  title: string;
  titleDe: string | null;
  lines: StoryLine[];
}

// Baut aus eigenen Fotos eine kurze Lerngeschichte: Wörter, Ort, Datum und
// eigene Erinnerungen fließen als Kontext an die On-Device-KI; die englische
// Geschichte wird danach auf dem Gerät in Zielsprache und Deutsch übersetzt.
export async function createStory(language: LanguageCode, photos: StoryPhotoCandidate[]): Promise<GeneratedStory> {
  const context = await Promise.all(
    photos.map(async (photo, index) => {
      const coordinates = parseCoordinates(photo.location);
      const [place, memory] = await Promise.all([
        coordinates ? reverseGeocode(coordinates) : Promise.resolve(null),
        getMemoryForPhoto(photo.fotoId),
      ]);
      const date = new Date(photo.timestamp);
      return {
        photo: index,
        things: photo.wordsEn.slice(0, 4),
        place: place ?? undefined,
        date: `${MONTHS_EN[date.getMonth()]} ${date.getFullYear()}`,
        ownNote: memory?.text ?? undefined,
      };
    })
  );

  const story = await generateStory(JSON.stringify(context), 'A2');

  // Pro Foto genau ein Textteil - fehlende Teile (falls die KI eins
  // auslässt) werden in Reihenfolge aufgefüllt.
  const textsByPhoto: string[] = photos.map((_, index) => {
    const part = story.parts.find((entry) => entry.photoIndex === index) ?? story.parts[index];
    return part?.text?.trim() ?? '';
  });
  const usable = photos
    .map((photo, index) => ({ photo, text: textsByPhoto[index] }))
    .filter((entry) => entry.text.length > 0);

  const englishTexts = [story.title, ...usable.map((entry) => entry.text)];
  const [target, german] = await Promise.all([
    language === SOURCE_LANGUAGE ? Promise.resolve(englishTexts) : translate(englishTexts, SOURCE_LANGUAGE, language),
    translate(englishTexts, SOURCE_LANGUAGE, NATIVE_LANGUAGE),
  ]);

  const usesTransliteration = LEARNING_LANGUAGES[language].usesTransliteration;
  const lines: StoryLine[] = usable.map((entry, index) => {
    const text = target[index + 1] ?? entry.text;
    return {
      assetId: entry.photo.assetId,
      photoUri: entry.photo.photoUri,
      text,
      german: german[index + 1] ?? null,
      transliteration: usesTransliteration ? transliterate(text) : null,
    };
  });

  return { title: target[0] ?? story.title, titleDe: german[0] ?? null, lines };
}
