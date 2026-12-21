// Logik des Kinder-Modus im Sprachmodus: Bildsymbole statt Wörter, deutsche
// Sprachansagen statt Text, kurze Spielrunden nur mit Hören und Fotos.
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { ImageLabel } from '../modules/image-classifier/src';
import { CandidatePhoto, resolvePhotoDetails } from './mediaLibraryService';
import { classifyPhoto, isJunkLabels, isLikelyScreenshot } from './junkPhotoFilter';
import { upsertPhoto } from '../db/photoRepository';
import { listDueVocabulary, listRandomVocabulary, VocabularyWithPhoto } from '../db/vocabularyRepository';
import { emojiForWord, symbolForLabel } from './kidEmoji';
import { DiscoveryPhoto } from './languageService';
import { LanguageCode, LEARNING_LANGUAGES } from './languageConfig';
import { shuffle } from './quizService';

const GERMAN_VOICE = 'de-DE';
const MIN_LABEL_CONFIDENCE = 0.3;
export const MAX_SYMBOLS_PER_PHOTO = 4;

// --- Sprache & Rückmeldung -------------------------------------------------

// Deutsche Ansage (Anleitung für das Kind). Unterbricht laufende Ansagen.
export function sayGerman(text: string): void {
  Speech.stop();
  Speech.speak(text, { language: GERMAN_VOICE, rate: 0.95 });
}

// Wort in der Lernsprache - zweimal, mit kurzer Pause, damit es hängen bleibt.
export function sayWord(word: string, language: LanguageCode, options: { twice?: boolean; slow?: boolean } = {}): void {
  const voice = LEARNING_LANGUAGES[language].speechLanguage;
  const rate = options.slow ? 0.5 : 0.85;
  Speech.stop();
  Speech.speak(word, { language: voice, rate });
  // Zweites Mal wird hinten angestellt (iOS spielt Ansagen nacheinander ab).
  if (options.twice) Speech.speak(word, { language: voice, rate });
}

// Deutscher Satzanfang, danach das Wort in der Lernsprache ("Schau mal: dog").
export function sayGermanThenWord(prefix: string, word: string, language: LanguageCode): void {
  Speech.stop();
  Speech.speak(prefix, { language: GERMAN_VOICE, rate: 0.95 });
  Speech.speak(word, { language: LEARNING_LANGUAGES[language].speechLanguage, rate: 0.85 });
}

// Mehrere Wörter nacheinander vorlesen (optional nach einer deutschen
// Ansage); meldet, welches gerade gesprochen wird (für das Aufleuchten der
// passenden Taste).
export function sayWordsInSequence(
  words: string[],
  language: LanguageCode,
  onSpeaking: (index: number | null) => void,
  germanPrefix?: string
): void {
  const voice = LEARNING_LANGUAGES[language].speechLanguage;
  Speech.stop();
  if (germanPrefix) Speech.speak(germanPrefix, { language: GERMAN_VOICE, rate: 0.95 });
  words.forEach((word, index) => {
    Speech.speak(word, {
      language: voice,
      rate: 0.8,
      onStart: () => onSpeaking(index),
      onDone: () => {
        if (index === words.length - 1) onSpeaking(null);
      },
      onStopped: () => onSpeaking(null),
    });
  });
}

// Text in der Lernsprache einmal in normalem Tempo (z. B. Bilderbuch-Seite).
export function sayText(text: string, language: LanguageCode): void {
  Speech.stop();
  Speech.speak(text, { language: LEARNING_LANGUAGES[language].speechLanguage, rate: 0.8 });
}

export function stopSpeaking(): void {
  Speech.stop();
}

export function tapFeedback(): void {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
}

export function successFeedback(): void {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
}

export function gentleFeedback(): void {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => undefined);
}

const PRAISE = ['Super!', 'Toll gemacht!', 'Richtig!', 'Klasse!', 'Prima!', 'Ja, genau!'];
export function randomPraise(): string {
  return PRAISE[Math.floor(Math.random() * PRAISE.length)];
}

// --- Bildsymbole aus Fotos ---------------------------------------------------

export interface KidWord {
  wordEn: string;
  emoji: string;
}

// Nur Begriffe mit eindeutigem Bildsymbol - das Kind kann nicht lesen.
export function extractKidWords(labels: ImageLabel[], max = MAX_SYMBOLS_PER_PHOTO): KidWord[] {
  const words: KidWord[] = [];
  for (const label of labels) {
    if (label.confidence < MIN_LABEL_CONFIDENCE) continue;
    const symbol = symbolForLabel(label.identifier);
    if (!symbol) continue;
    if (words.some((entry) => entry.wordEn === symbol.word || entry.emoji === symbol.emoji)) continue;
    words.push({ wordEn: symbol.word, emoji: symbol.emoji });
    if (words.length >= max) break;
  }
  return words;
}

export interface KidPhoto {
  photo: DiscoveryPhoto;
  words: KidWord[];
}

export async function prepareKidPhoto(candidate: CandidatePhoto): Promise<KidPhoto | null> {
  if (isLikelyScreenshot(candidate)) return null;
  const details = await resolvePhotoDetails(candidate);
  const fotoId = await upsertPhoto(details);
  const labels = await classifyPhoto(fotoId, details.uri);
  if (labels.length === 0 || isJunkLabels(labels)) return null;
  const words = extractKidWords(labels);
  if (words.length === 0) return null;
  return {
    photo: { fotoId, assetId: candidate.assetId, photoUri: candidate.uri, wordsEn: words.map((word) => word.wordEn) },
    words,
  };
}

// --- Spielrunde (nur Hören und Fotos) --------------------------------------

export const KID_ROUND_SIZE = 5;
export const KID_MIN_WORDS = 3;

export type KidQuestionType = 'HOEREN_FOTO' | 'FOTO_HOEREN';

export interface KidQuestion {
  type: KidQuestionType;
  target: VocabularyWithPhoto;
  // HOEREN_FOTO: 3 Fotos zur Auswahl; FOTO_HOEREN: 2 Wörter zum Anhören
  options: VocabularyWithPhoto[];
}

// Nur Wörter mit Foto und Bildsymbol (also aus dem Kinder-Modus).
function isKidFriendly(vocab: VocabularyWithPhoto): boolean {
  return Boolean(vocab.photoUri) && emojiForWord(vocab.wordEn) !== null;
}

function pickDistractors(
  target: VocabularyWithPhoto,
  pool: VocabularyWithPhoto[],
  count: number
): VocabularyWithPhoto[] {
  const chosen: VocabularyWithPhoto[] = [];
  for (const entry of shuffle(pool)) {
    if (entry.id === target.id || entry.wordEn === target.wordEn) continue;
    if (entry.photoUri === target.photoUri) continue;
    if (chosen.some((other) => other.wordEn === entry.wordEn || other.photoUri === entry.photoUri)) continue;
    chosen.push(entry);
    if (chosen.length >= count) break;
  }
  return chosen;
}

export async function countKidWords(language: LanguageCode): Promise<number> {
  const pool = await listRandomVocabulary(language, [], 200);
  return pool.filter(isKidFriendly).length;
}

// Fällige Wörter zuerst, aufgefüllt mit zufälligen - immer KID_ROUND_SIZE Fragen,
// abwechselnd "Hören -> Foto tippen" und "Foto sehen -> richtiges Wort tippen".
export async function buildKidRound(language: LanguageCode): Promise<KidQuestion[]> {
  const pool = (await listRandomVocabulary(language, [], 200)).filter(isKidFriendly);
  if (pool.length < KID_MIN_WORDS) return [];

  const due = (await listDueVocabulary(language, 50)).filter(isKidFriendly);
  const targets: VocabularyWithPhoto[] = [];
  for (const entry of [...shuffle(due), ...shuffle(pool)]) {
    if (targets.some((other) => other.id === entry.id)) continue;
    targets.push(entry);
    if (targets.length >= KID_ROUND_SIZE) break;
  }
  // Bei wenigen Wörtern dürfen sich Fragen wiederholen.
  while (targets.length < KID_ROUND_SIZE) targets.push(pool[targets.length % pool.length]);

  return targets.map((target, index) => {
    const type: KidQuestionType = index % 2 === 0 ? 'HOEREN_FOTO' : 'FOTO_HOEREN';
    const distractors = pickDistractors(target, pool, type === 'HOEREN_FOTO' ? 2 : 1);
    return { type, target, options: shuffle([target, ...distractors]) };
  });
}
