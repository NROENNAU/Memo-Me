// Ablauf einer Vokabel-Runde ohne Oberfläche: welches Foto als Nächstes
// kommt (bevorzugt Fotos mit neuen oder fälligen Wörtern, optional nur zu
// einem Thema) und welche Aufgaben es darauf gibt.
import { Image as RNImage } from 'react-native';
import { ImageObjectLabel } from '../modules/image-classifier/src';
import { CandidatePhoto, listCandidatePhotos, resolvePhotoDetails } from './mediaLibraryService';
import { classifyPhoto, isJunkLabels, isLikelyScreenshot } from './junkPhotoFilter';
import { upsertPhoto } from '../db/photoRepository';
import { getPhotoAnalyses, markPhotoShown, PhotoAnalysisRow, savePhotoAnalysis } from '../db/vocabRepository';
import { detectRawHits, placeVocabMarkers, vocabFromHits } from './vocabService';
import { VOCAB_ENTRIES } from './vocabDictionary';
import { shuffle } from './quizService';
import { getProgress, isDue, MASTERED_STAGE, ProgressMap } from './vocabProgress';
import {
  colorSentence,
  countSentence,
  MAX_COUNT,
  MIN_COUNT,
  OPPOSITE_POSITION,
  plausibleColors,
  positionOf,
  positionSentence,
} from './vocab/grammar';
import { PhotoSource } from '../types/PhotoSource';
import {
  ColorName,
  LanguageCode,
  PlacedVocabItem,
  VocabEntry,
  VocabTheme,
} from '../types/vocab';

// Stand der Bilderkennung - ältere gespeicherte Analysen werden neu erstellt.
const ANALYSIS_VERSION = 2;
// So viele Fotos werden als Auswahl für das nächste Foto vorgehalten.
const LOOKAHEAD = 4;
// Wie viele Fotos der Quelle überhaupt in Frage kommen.
const CANDIDATE_LIMIT = 160;
// Ein kürzlich gezeigtes Foto kommt erst später wieder dran.
const RECENTLY_SHOWN_MS = 3 * 24 * 60 * 60 * 1000;

const MIN_PHOTO_ASPECT_RATIO = 0.55;
const MAX_PHOTO_ASPECT_RATIO = 1.8;

function getPhotoAspectRatio(uri: string): Promise<number> {
  return new Promise((resolve) => {
    RNImage.getSize(
      uri,
      (width, height) => {
        const ratio = height > 0 ? width / height : 1;
        resolve(Math.min(MAX_PHOTO_ASPECT_RATIO, Math.max(MIN_PHOTO_ASPECT_RATIO, ratio)));
      },
      () => resolve(1)
    );
  });
}

export interface RoundPhoto {
  assetId: string;
  uri: string;
  aspectRatio: number;
  items: PlacedVocabItem[];
  rawHits: ImageObjectLabel[];
}

interface WordState {
  isNew: boolean;
  isDue: boolean;
  isMastered: boolean;
}

export function wordState(progress: ProgressMap, key: string, languages: LanguageCode[]): WordState {
  const now = Date.now();
  let isNew = false;
  let due = false;
  let mastered = true;
  for (const language of languages) {
    const entry = getProgress(progress, key, language);
    if (!entry) {
      isNew = true;
      mastered = false;
      continue;
    }
    if (isDue(entry, now)) due = true;
    if (entry.stage < MASTERED_STAGE) mastered = false;
  }
  return { isNew, isDue: due, isMastered: mastered };
}

// MARK: - Fotoauswahl

export class PhotoPicker {
  private queue: CandidatePhoto[] = [];
  private analyzed: PhotoAnalysisRow[] = [];
  private used = new Set<string>();
  private work: Promise<void> = Promise.resolve();

  constructor(
    private readonly source: PhotoSource,
    private readonly theme: VocabTheme,
    private readonly languages: LanguageCode[],
    private readonly progress: ProgressMap
  ) {}

  async init(): Promise<number> {
    const candidates = (await listCandidatePhotos(this.source, CANDIDATE_LIMIT)).filter(
      (candidate) => !isLikelyScreenshot(candidate)
    );
    const cached = await getPhotoAnalyses(candidates.map((candidate) => candidate.assetId));
    for (const candidate of shuffle(candidates)) {
      const row = cached.get(candidate.assetId);
      if (row && row.version === ANALYSIS_VERSION) {
        if (!row.isJunk) this.analyzed.push(row);
      } else {
        this.queue.push(candidate);
      }
    }
    return candidates.length;
  }

  private async analyze(candidate: CandidatePhoto): Promise<void> {
    try {
      const details = await resolvePhotoDetails(candidate);
      const fotoId = await upsertPhoto(details);
      const labels = await classifyPhoto(fotoId, details.uri);
      const isJunk = isJunkLabels(labels);
      const [hits, aspectRatio] = isJunk
        ? [[], 1]
        : await Promise.all([detectRawHits(details.uri), getPhotoAspectRatio(details.uri)]);
      const row: PhotoAnalysisRow = {
        assetId: candidate.assetId,
        uri: details.uri,
        version: ANALYSIS_VERSION,
        isJunk,
        hits,
        aspectRatio,
        lastShownAt: null,
      };
      await savePhotoAnalysis(row);
      if (!isJunk) this.analyzed.push(row);
    } catch (error) {
      console.error('Foto für Vokabel-Runde konnte nicht analysiert werden, überspringe:', error);
    }
  }

  private available(): PhotoAnalysisRow[] {
    return this.analyzed.filter((row) => !this.used.has(row.assetId) && this.score(row, new Set()) > 0);
  }

  // Analysiert weitere Fotos, bis genug zur Auswahl stehen. Läuft nie
  // parallel (die Bilderkennung arbeitet ohnehin eins nach dem anderen).
  private ensure(count: number): Promise<void> {
    this.work = this.work.then(async () => {
      while (this.available().length < count && this.queue.length > 0) {
        const next = this.queue.shift();
        if (next) await this.analyze(next);
      }
    });
    return this.work;
  }

  // Im Hintergrund schon die Auswahl für das übernächste Foto vorbereiten.
  prefetch(): void {
    this.ensure(LOOKAHEAD).catch(() => undefined);
  }

  // Wie lohnend ein Foto gerade ist: neue Wörter zählen am meisten, fällige
  // viel, bekannte kaum. 0 = ungeeignet (z. B. nichts zum Thema).
  score(row: PhotoAnalysisRow, shownThisRound: ReadonlySet<string>): number {
    const items = vocabFromHits(row.hits);
    if (items.length === 0) return 0;
    if (this.theme !== 'all' && !items.some((item) => item.entry.category === this.theme)) return 0;

    let score = 0.1;
    for (const item of items) {
      const state = wordState(this.progress, item.entry.key, this.languages);
      const weight = item.region ? 1 : 0.6;
      if (state.isNew && !shownThisRound.has(item.entry.key)) score += 3 * weight;
      else if (state.isDue) score += 2 * weight;
      else if (!state.isMastered) score += 0.5 * weight;
      else score += 0.1;
    }
    if (row.lastShownAt && Date.now() - row.lastShownAt < RECENTLY_SHOWN_MS) score *= 0.3;
    return score;
  }

  private async toRoundPhoto(row: PhotoAnalysisRow, shownThisRound: ReadonlySet<string>): Promise<RoundPhoto> {
    this.used.add(row.assetId);
    markPhotoShown(row.assetId).catch(() => undefined);
    // Der gespeicherte Dateipfad kann veraltet sein - frisch auflösen.
    let uri = row.uri;
    try {
      const details = await resolvePhotoDetails({
        assetId: row.assetId,
        uri: row.uri,
        creationTime: null,
        filename: '',
      });
      uri = details.uri;
    } catch {
      // Gespeicherten Pfad verwenden.
    }
    const items = placeVocabMarkers(vocabFromHits(row.hits, shownThisRound), row.aspectRatio);
    return { assetId: row.assetId, uri, aspectRatio: row.aspectRatio, items, rawHits: row.hits };
  }

  async next(shownThisRound: ReadonlySet<string>): Promise<RoundPhoto | null> {
    await this.ensure(LOOKAHEAD);
    const options = this.available();
    if (options.length === 0) return null;
    // Bestes Foto, mit etwas Zufall unter ähnlich guten.
    const scored = options.map((row) => ({ row, score: this.score(row, shownThisRound) * (0.85 + Math.random() * 0.3) }));
    scored.sort((a, b) => b.score - a.score);
    return this.toRoundPhoto(scored[0].row, shownThisRound);
  }

  // Tagesfoto: ein bestimmtes Foto, falls es noch nutzbar ist.
  async byAssetId(assetId: string): Promise<RoundPhoto | null> {
    await this.ensure(1);
    let row = this.analyzed.find((candidate) => candidate.assetId === assetId);
    if (!row) {
      const queued = this.queue.find((candidate) => candidate.assetId === assetId);
      if (queued) {
        this.queue = this.queue.filter((candidate) => candidate !== queued);
        await this.analyze(queued);
        row = this.analyzed.find((candidate) => candidate.assetId === assetId);
      }
    }
    return row ? this.toRoundPhoto(row, new Set()) : null;
  }
}

// MARK: - Aufgaben

export type TaskKind = 'find' | 'listen' | 'name' | 'truefalse' | 'spot';

export interface VocabTask {
  id: string;
  kind: TaskKind;
  photo: RoundPhoto;
  // Betroffene Vokabel (bei 'spot' mit falscher Aussage: das Wort, nach dem
  // gefragt wird, das aber nicht im Foto ist).
  entry: VocabEntry;
  // Index der Vokabel im Foto, falls sie dort vorkommt.
  itemIndex: number | null;
  language: LanguageCode;
  // name: Antwortmöglichkeiten in der Ziel-Sprache.
  options?: string[];
  correctOption?: string;
  // truefalse/spot: Aussage in der Ziel-Sprache (bei spot nur das Wort) und
  // ob sie stimmt.
  statement?: string;
  statementHome?: string;
  isTrue?: boolean;
  // Wer dran ist (Index in der Spielerliste).
  player: number;
  // Zählt für den Lernstand dieses Worts (nicht bei der Falle "Ist das
  // auf dem Foto?", wenn das Wort gar nicht vorkommt).
  countsForProgress: boolean;
}

let taskCounter = 0;
function nextTaskId(): string {
  taskCounter += 1;
  return `task-${taskCounter}`;
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

// Ziel-Sprache, in der das Wort am dringendsten geübt werden sollte.
function languageToPractice(progress: ProgressMap, key: string, languages: LanguageCode[]): LanguageCode {
  const now = Date.now();
  let best = languages[0];
  let bestScore = Infinity;
  for (const language of languages) {
    const entry = getProgress(progress, key, language);
    // Fällig + niedrige Stufe zuerst.
    const score = !entry ? -1 : (isDue(entry, now) ? 0 : 10) + entry.stage + Math.random() * 0.5;
    if (score < bestScore) {
      best = language;
      bestScore = score;
    }
  }
  return best;
}

function stageOf(progress: ProgressMap, key: string, language: LanguageCode): number {
  return getProgress(progress, key, language)?.stage ?? 1;
}

// Farben, die sich deutlich von der echten unterscheiden (kein "blau" vs.
// "hellblau" als Falle).
const SIMILAR_COLORS: ColorName[][] = [
  ['blue', 'lightblue', 'turquoise'],
  ['grey', 'white', 'black'],
  ['brown', 'orange', 'red'],
  ['green', 'turquoise'],
  ['pink', 'purple', 'red'],
  ['yellow', 'orange'],
];

function clearlyDifferentColors(entry: VocabEntry, color: ColorName): ColorName[] {
  const similar = new Set(SIMILAR_COLORS.filter((group) => group.includes(color)).flat());
  similar.add(color);
  return plausibleColors(entry).filter((candidate) => !similar.has(candidate));
}

interface Statement {
  text: Record<LanguageCode, string>;
  isTrue: boolean;
}

function sentenceIn(build: (language: LanguageCode) => string | null): Record<LanguageCode, string> | null {
  const de = build('de');
  const en = build('en');
  const ru = build('ru');
  return de && en && ru ? { de, en, ru } : null;
}

// Eine wahre oder falsche Aussage über diese Vokabel im Foto.
export function photoStatements(item: PlacedVocabItem): Statement[] {
  const statements: Statement[] = [];
  const entry = item.entry;

  if (item.color) {
    const color = item.color;
    const truth = sentenceIn((language) => colorSentence(entry, color, language));
    const wrongColor = clearlyDifferentColors(entry, color);
    if (truth) statements.push({ text: truth, isTrue: true });
    if (wrongColor.length > 0) {
      const other = pick(wrongColor);
      const lie = sentenceIn((language) => colorSentence(entry, other, language));
      if (lie) statements.push({ text: lie, isTrue: false });
    }
  }

  const amount = item.count ?? null;
  if (item.marker && !amount) {
    const position = positionOf(item.marker);
    if (position) {
      const truth = sentenceIn((language) => positionSentence(entry, position, language));
      const lie = sentenceIn((language) => positionSentence(entry, OPPOSITE_POSITION[position], language));
      if (truth) statements.push({ text: truth, isTrue: true });
      if (lie) statements.push({ text: lie, isTrue: false });
    }
  }

  if (amount) {
    const truth = sentenceIn((language) => countSentence(entry, amount, language));
    const otherAmount = amount + (amount >= MAX_COUNT || (amount > MIN_COUNT && Math.random() < 0.5) ? -1 : 1);
    const lie = sentenceIn((language) => countSentence(entry, otherAmount, language));
    if (truth) statements.push({ text: truth, isTrue: true });
    if (lie) statements.push({ text: lie, isTrue: false });
  }

  return statements;
}

// Wahre Sätze über das Foto für die Vokabel-Karte ("Auf deinem Foto: ...").
export function truePhotoSentences(item: PlacedVocabItem): Record<LanguageCode, string>[] {
  return photoStatements(item)
    .filter((statement) => statement.isTrue)
    .map((statement) => statement.text);
}

function nameOptions(task: { entry: VocabEntry; language: LanguageCode }, photo: RoundPhoto): string[] {
  const correct = task.entry.translations[task.language].word;
  const onPhoto = photo.items
    .map((item) => item.entry)
    .filter((entry) => entry.key !== task.entry.key);
  const sameCategory = VOCAB_ENTRIES.filter(
    (entry) => entry.key !== task.entry.key && entry.category === task.entry.category
  );
  const pool = [...shuffle(onPhoto), ...shuffle(sameCategory), ...shuffle(VOCAB_ENTRIES)];
  const options = new Set<string>([correct]);
  for (const entry of pool) {
    if (options.size >= 4) break;
    options.add(entry.translations[task.language].word);
  }
  return shuffle(Array.from(options));
}

interface ChallengeOptions {
  progress: ProgressMap;
  languages: LanguageCode[];
  homeLanguage: LanguageCode;
  playerCount: number;
  // Wer auf diesem Foto anfängt.
  firstPlayer: number;
  maxTasks: number;
}

// Aufgaben für ein Foto, nachdem die neuen Wörter darauf gelernt wurden.
export function buildChallenges(photo: RoundPhoto, options: ChallengeOptions): VocabTask[] {
  const { progress, languages, homeLanguage, playerCount, firstPlayer, maxTasks } = options;

  // Wichtigste zuerst: fällig, dann in Arbeit, dann sicher.
  const candidates = photo.items
    .map((item, index) => {
      const state = wordState(progress, item.entry.key, languages);
      let priority = 2;
      if (state.isDue) priority = 0;
      else if (!state.isMastered) priority = 1;
      return { item, index, priority: priority + Math.random() * 0.9 };
    })
    .filter(({ item }) => languages.some((language) => getProgress(progress, item.entry.key, language)))
    .sort((a, b) => a.priority - b.priority);

  const tasks: VocabTask[] = [];
  for (const { item, index } of candidates) {
    if (tasks.length >= maxTasks) break;
    const language = languageToPractice(progress, item.entry.key, languages);
    const stage = stageOf(progress, item.entry.key, language);
    const base = {
      id: nextTaskId(),
      photo,
      entry: item.entry,
      itemIndex: index,
      language,
      player: 0,
      countsForProgress: true,
    };

    if (!item.marker) {
      tasks.push({ ...base, kind: 'spot', statement: item.entry.translations[language].word, isTrue: true });
      continue;
    }

    const kinds: TaskKind[] = ['find'];
    if (stage >= 2) kinds.push('name');
    if (stage >= 3) kinds.push('listen', 'name');
    const statements = stage >= 2 ? photoStatements(item) : [];
    if (statements.length > 0) kinds.push('truefalse', 'truefalse');
    const kind = pick(kinds);

    if (kind === 'name') {
      const options = nameOptions({ entry: item.entry, language }, photo);
      tasks.push({ ...base, kind, options, correctOption: item.entry.translations[language].word });
    } else if (kind === 'truefalse') {
      const statement = pick(statements);
      tasks.push({
        ...base,
        kind,
        statement: statement.text[language],
        statementHome: statement.text[homeLanguage],
        isTrue: statement.isTrue,
      });
    } else {
      tasks.push({ ...base, kind });
    }
  }

  // Gelegentlich eine Falle: Ist dieses Wort auf dem Foto? (Ist es nicht.)
  if (tasks.length < maxTasks && tasks.length > 0 && Math.random() < 0.5) {
    const presentKeys = new Set(photo.items.map((item) => item.entry.key));
    const known = VOCAB_ENTRIES.filter(
      (entry) =>
        !presentKeys.has(entry.key) &&
        languages.some((language) => getProgress(progress, entry.key, language))
    );
    if (known.length > 0) {
      const entry = pick(known);
      const language = languageToPractice(progress, entry.key, languages);
      tasks.splice(Math.floor(Math.random() * (tasks.length + 1)), 0, {
        id: nextTaskId(),
        kind: 'spot',
        photo,
        entry,
        itemIndex: null,
        language,
        statement: entry.translations[language].word,
        isTrue: false,
        player: 0,
        countsForProgress: false,
      });
    }
  }

  // Bei zwei Spielern gleich viele Aufgaben für beide.
  const fairCount = playerCount > 1 ? tasks.length - (tasks.length % playerCount) : tasks.length;
  return tasks.slice(0, fairCount).map((task, index) => ({
    ...task,
    player: (firstPlayer + index) % playerCount,
  }));
}

// "Weißt du's noch?" am Rundenende: die in dieser Runde gelernten Wörter
// noch einmal auf ihrem Foto benennen.
export function buildReview(
  learned: { photo: RoundPhoto; itemIndex: number }[],
  options: Omit<ChallengeOptions, 'maxTasks' | 'homeLanguage'> & { maxTasks: number }
): VocabTask[] {
  const { progress, languages, playerCount, firstPlayer, maxTasks } = options;
  const usable = shuffle(learned.filter(({ photo, itemIndex }) => photo.items[itemIndex]?.marker));
  const limited = Math.min(usable.length, maxTasks);
  const count = limited - (limited % playerCount);
  return usable.slice(0, count).map(({ photo, itemIndex }, index) => {
    const entry = photo.items[itemIndex].entry;
    const language = languageToPractice(progress, entry.key, languages);
    return {
      id: nextTaskId(),
      kind: 'name' as const,
      photo,
      entry,
      itemIndex,
      language,
      options: nameOptions({ entry, language }, photo),
      correctOption: entry.translations[language].word,
      player: (firstPlayer + index) % playerCount,
      countsForProgress: true,
    };
  });
}
