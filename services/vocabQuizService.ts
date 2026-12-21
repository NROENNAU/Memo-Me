// Baut eine Vokabel-Übungsrunde aus fälligen Wörtern (Karteikasten-System).
// Vier Fragearten wechseln sich ab - je nachdem, was zu einem Wort vorliegt:
// - FOTO_WORT: eigenes Foto sehen, richtiges Wort wählen
// - HOEREN:    Wort hören, richtiges Foto wählen
// - BEDEUTUNG: Wort lesen, deutsche Bedeutung wählen
// - LUECKE:    Beispielsatz mit Lücke ergänzen
import {
  listDueVocabulary,
  listRandomVocabulary,
  VocabQuestionType,
  VocabularyWithPhoto,
} from '../db/vocabularyRepository';
import { LanguageCode } from './languageConfig';
import { shuffle } from './quizService';

export const SESSION_SIZE = 10;
export const MIN_WORDS_FOR_QUIZ = 4;
const OPTION_COUNT = 4;
export const GAP = '_____';

export interface QuizOption {
  vocabularyId: number;
  label: string;
  photoUri?: string | null;
}

export interface VocabQuestion {
  type: VocabQuestionType;
  vocabulary: VocabularyWithPhoto;
  // Satz mit Lücke (nur bei LUECKE)
  sentence?: string;
  options: QuizOption[];
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Ersetzt das Wort im Beispielsatz durch eine Lücke - nur, wenn es dort in
// genau dieser Form vorkommt (bei Russisch wird ein Wort oft gebeugt, dann
// passt die Lückenfrage nicht und eine andere Frageart wird gewählt).
export function buildGapSentence(example: string | null, word: string): string | null {
  if (!example) return null;
  // Buchstaben-Klasse bewusst ausgeschrieben (statt \p{L}), da nicht jede
  // JS-Engine Unicode-Eigenschaften in regulären Ausdrücken unterstützt.
  const letters = 'A-Za-zÀ-ÖØ-öø-ÿА-Яа-яЁё';
  const pattern = new RegExp(`(^|[^${letters}])(${escapeRegExp(word)})(?=$|[^${letters}])`, 'i');
  if (!pattern.test(example)) return null;
  return example.replace(pattern, `$1${GAP}`);
}

function possibleTypes(vocab: VocabularyWithPhoto, distractorsWithPhoto: number): VocabQuestionType[] {
  const types: VocabQuestionType[] = [];
  if (vocab.photoUri) types.push('FOTO_WORT');
  if (vocab.photoUri && distractorsWithPhoto >= OPTION_COUNT - 1) types.push('HOEREN');
  if (vocab.meaningDe) types.push('BEDEUTUNG');
  if (buildGapSentence(vocab.example, vocab.word)) types.push('LUECKE');
  return types.length > 0 ? types : ['BEDEUTUNG'];
}

function optionLabel(type: VocabQuestionType, vocab: VocabularyWithPhoto): string {
  return type === 'BEDEUTUNG' ? vocab.meaningDe ?? vocab.wordEn : vocab.word;
}

async function buildQuestion(
  vocab: VocabularyWithPhoto,
  language: LanguageCode,
  previousType: VocabQuestionType | null
): Promise<VocabQuestion> {
  const pool = await listRandomVocabulary(language, [vocab.id], 12);
  const withPhoto = pool.filter((entry) => entry.photoUri);
  const types = possibleTypes(vocab, withPhoto.length);
  // Möglichst nicht zweimal hintereinander dieselbe Frageart.
  const varied = types.filter((type) => type !== previousType);
  const type = shuffle(varied.length > 0 ? varied : types)[0];

  const source = type === 'HOEREN' ? withPhoto : pool;
  const seenLabels = new Set([optionLabel(type, vocab).toLowerCase()]);
  const distractors: VocabularyWithPhoto[] = [];
  for (const entry of source) {
    const label = optionLabel(type, entry).toLowerCase();
    if (seenLabels.has(label)) continue;
    seenLabels.add(label);
    distractors.push(entry);
    if (distractors.length >= OPTION_COUNT - 1) break;
  }

  const options = shuffle([vocab, ...distractors]).map((entry) => ({
    vocabularyId: entry.id,
    label: optionLabel(type, entry),
    photoUri: entry.photoUri,
  }));

  return {
    type,
    vocabulary: vocab,
    sentence: type === 'LUECKE' ? buildGapSentence(vocab.example, vocab.word) ?? undefined : undefined,
    options,
  };
}

// Fällige Wörter zuerst. Ist nichts fällig, gibt es (auf Wunsch) eine
// Extra-Runde mit zufälligen Wörtern.
export async function buildQuizSession(language: LanguageCode, extraRound: boolean): Promise<VocabQuestion[]> {
  const words = extraRound
    ? await listRandomVocabulary(language, [], SESSION_SIZE)
    : await listDueVocabulary(language, SESSION_SIZE);

  const questions: VocabQuestion[] = [];
  let previousType: VocabQuestionType | null = null;
  for (const word of shuffle(words)) {
    const question = await buildQuestion(word, language, previousType);
    questions.push(question);
    previousType = question.type;
  }
  return questions;
}
