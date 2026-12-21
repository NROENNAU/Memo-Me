// Grammatik für Sätze über das konkrete Foto ("Der Himmel ist blau.",
// "Das Boot ist links.", "Auf dem Foto sind drei Hunde."). Bewusst nur für
// Wörter, die die Bilderkennung mit Position findet - für sie sind Genus,
// Plural und plausible Farben hier hinterlegt. Alle Sätze beschreiben nur,
// was die Erkennung wirklich festgestellt hat.
import { ColorName, LanguageCode, PhotoPosition, VocabEntry } from '../../types/vocab';
import { COLOR_WORDS } from './colors';

type Gender = 'm' | 'f' | 'n' | 'pl';

interface CountForms {
  // Plural im Deutschen/Englischen, Russisch Genitiv Singular (nach 2-4)
  // und Genitiv Plural (ab 5).
  de: string;
  en: string;
  ruGenSg: string;
  ruGenPl: string;
}

interface NounGrammar {
  de: Gender;
  ru: Gender;
  enPlural?: boolean;
  // Farben, die für dieses Ding plausibel sind - eine andere erkannte Farbe
  // wird lieber gar nicht genannt (z. B. kein "grauer Baum" im Schatten).
  colors?: ColorName[];
  count?: CountForms;
}

const SKY: ColorName[] = ['blue', 'lightblue', 'grey', 'white', 'black', 'orange', 'pink'];
const WATER: ColorName[] = ['blue', 'lightblue', 'turquoise', 'green', 'grey'];
const VEGETATION: ColorName[] = ['green', 'brown', 'yellow', 'orange', 'red'];
const GROUND: ColorName[] = ['green', 'yellow', 'brown'];
const STONE: ColorName[] = ['grey', 'brown', 'green', 'white'];
const ROAD: ColorName[] = ['grey', 'black'];
const BUILDING: ColorName[] = ['white', 'grey', 'yellow', 'red', 'brown', 'orange', 'pink', 'blue'];
const FURNITURE: ColorName[] = ['white', 'black', 'grey', 'brown', 'red', 'blue', 'green', 'yellow'];
const ANY: ColorName[] = [
  'black',
  'white',
  'grey',
  'red',
  'orange',
  'yellow',
  'green',
  'lightblue',
  'blue',
  'turquoise',
  'purple',
  'pink',
  'brown',
];

function count(de: string, en: string, ruGenSg: string, ruGenPl: string): CountForms {
  return { de, en, ruGenSg, ruGenPl };
}

const GRAMMAR: Record<string, NounGrammar> = {
  sky: { de: 'm', ru: 'n', colors: SKY },
  tree: { de: 'm', ru: 'n', colors: VEGETATION },
  grass: { de: 'n', ru: 'f', colors: GROUND },
  field: { de: 'n', ru: 'n', colors: GROUND },
  mountain: { de: 'm', ru: 'f', colors: STONE },
  water: { de: 'n', ru: 'f', colors: WATER },
  sea: { de: 'n', ru: 'n', colors: WATER },
  road: { de: 'f', ru: 'f', colors: ROAD },
  building: { de: 'n', ru: 'n', colors: BUILDING },
  house: { de: 'n', ru: 'm', colors: BUILDING },
  plant: { de: 'f', ru: 'n', colors: ['green'] },
  table: { de: 'm', ru: 'm', colors: ['white', 'black', 'brown'] },
  chair: { de: 'm', ru: 'm', colors: FURNITURE, count: count('Stühle', 'chairs', 'стула', 'стульев') },
  armchair: { de: 'm', ru: 'n', colors: FURNITURE },
  couch: { de: 'n', ru: 'm', colors: FURNITURE },
  bed: { de: 'n', ru: 'f', colors: FURNITURE },
  curtain: { de: 'm', ru: 'f', colors: ANY },
  mirror: { de: 'm', ru: 'n' },
  carpet: { de: 'm', ru: 'm', colors: ANY },
  shelf: { de: 'n', ru: 'f', colors: FURNITURE },
  door: { de: 'f', ru: 'f', colors: FURNITURE },
  window: { de: 'n', ru: 'n' },
  person: { de: 'f', ru: 'm', count: count('Personen', 'people', 'человека', 'человек') },
  bicycle: { de: 'n', ru: 'm', colors: ANY, count: count('Fahrräder', 'bicycles', 'велосипеда', 'велосипедов') },
  car: { de: 'n', ru: 'f', colors: ANY, count: count('Autos', 'cars', 'машины', 'машин') },
  motorcycle: { de: 'n', ru: 'm', colors: ANY, count: count('Motorräder', 'motorcycles', 'мотоцикла', 'мотоциклов') },
  airplane: { de: 'n', ru: 'm', count: count('Flugzeuge', 'airplanes', 'самолёта', 'самолётов') },
  bus: { de: 'm', ru: 'm', colors: ANY, count: count('Busse', 'buses', 'автобуса', 'автобусов') },
  train: { de: 'm', ru: 'm' },
  truck: { de: 'm', ru: 'm', colors: ANY, count: count('Lastwagen', 'trucks', 'грузовика', 'грузовиков') },
  boat: { de: 'n', ru: 'f', colors: ['white', 'blue', 'red', 'yellow', 'black'], count: count('Boote', 'boats', 'лодки', 'лодок') },
  traffic_light: { de: 'f', ru: 'm', count: count('Ampeln', 'traffic lights', 'светофора', 'светофоров') },
  fire_hydrant: { de: 'm', ru: 'm' },
  stop_sign: { de: 'n', ru: 'm' },
  parking_meter: { de: 'f', ru: 'm' },
  bench: { de: 'f', ru: 'f', colors: FURNITURE, count: count('Bänke', 'benches', 'скамейки', 'скамеек') },
  bird: { de: 'm', ru: 'f', count: count('Vögel', 'birds', 'птицы', 'птиц') },
  cat: { de: 'f', ru: 'f', count: count('Katzen', 'cats', 'кошки', 'кошек') },
  dog: { de: 'm', ru: 'f', count: count('Hunde', 'dogs', 'собаки', 'собак') },
  horse: { de: 'n', ru: 'f', count: count('Pferde', 'horses', 'лошади', 'лошадей') },
  sheep: { de: 'n', ru: 'f', count: count('Schafe', 'sheep', 'овцы', 'овец') },
  cow: { de: 'f', ru: 'f', count: count('Kühe', 'cows', 'коровы', 'коров') },
  elephant: { de: 'm', ru: 'm' },
  bear: { de: 'm', ru: 'm' },
  zebra: { de: 'n', ru: 'f' },
  giraffe: { de: 'f', ru: 'm' },
  backpack: { de: 'm', ru: 'm', colors: ANY, count: count('Rucksäcke', 'backpacks', 'рюкзака', 'рюкзаков') },
  umbrella: { de: 'm', ru: 'm', colors: ANY, count: count('Regenschirme', 'umbrellas', 'зонта', 'зонтов') },
  handbag: { de: 'f', ru: 'f', colors: ANY, count: count('Handtaschen', 'handbags', 'сумочки', 'сумочек') },
  tie: { de: 'f', ru: 'm', colors: ANY },
  suitcase: { de: 'm', ru: 'm', colors: ANY, count: count('Koffer', 'suitcases', 'чемодана', 'чемоданов') },
  skis: { de: 'pl', ru: 'pl', enPlural: true },
  snowboard: { de: 'n', ru: 'm' },
  ball: { de: 'm', ru: 'm', colors: ANY },
  kite: { de: 'm', ru: 'm', colors: ANY },
  skateboard: { de: 'n', ru: 'm' },
  surfboard: { de: 'n', ru: 'f', colors: ANY },
  tennis_racket: { de: 'm', ru: 'f' },
  bottle: { de: 'f', ru: 'f', count: count('Flaschen', 'bottles', 'бутылки', 'бутылок') },
  wine_glass: { de: 'n', ru: 'm', count: count('Weingläser', 'wine glasses', 'бокала', 'бокалов') },
  cup: { de: 'f', ru: 'f', colors: ANY, count: count('Tassen', 'cups', 'чашки', 'чашек') },
  fork: { de: 'f', ru: 'f' },
  knife: { de: 'n', ru: 'm' },
  spoon: { de: 'm', ru: 'f' },
  bowl: { de: 'f', ru: 'f', count: count('Schüsseln', 'bowls', 'миски', 'мисок') },
  banana: { de: 'f', ru: 'm', count: count('Bananen', 'bananas', 'банана', 'бананов') },
  apple: { de: 'm', ru: 'n', count: count('Äpfel', 'apples', 'яблока', 'яблок') },
  sandwich: { de: 'n', ru: 'm' },
  orange: { de: 'f', ru: 'm', count: count('Orangen', 'oranges', 'апельсина', 'апельсинов') },
  carrot: { de: 'f', ru: 'f' },
  hot_dog: { de: 'm', ru: 'm' },
  pizza: { de: 'f', ru: 'f' },
  donut: { de: 'm', ru: 'm' },
  cake: { de: 'm', ru: 'm' },
  toilet: { de: 'f', ru: 'm' },
  tv: { de: 'm', ru: 'm' },
  laptop: { de: 'm', ru: 'm' },
  computer_mouse: { de: 'f', ru: 'f' },
  remote: { de: 'f', ru: 'm' },
  keyboard: { de: 'f', ru: 'f' },
  phone: { de: 'n', ru: 'm' },
  microwave: { de: 'f', ru: 'f' },
  oven: { de: 'm', ru: 'f' },
  toaster: { de: 'm', ru: 'm' },
  sink: { de: 'f', ru: 'f' },
  refrigerator: { de: 'm', ru: 'm' },
  book: { de: 'n', ru: 'f', count: count('Bücher', 'books', 'книги', 'книг') },
  clock: { de: 'f', ru: 'pl' },
  vase: { de: 'f', ru: 'f', colors: ANY, count: count('Vasen', 'vases', 'вазы', 'ваз') },
  scissors: { de: 'f', ru: 'pl', enPlural: true },
  teddy_bear: { de: 'm', ru: 'm', colors: ANY },
  hair_drier: { de: 'm', ru: 'm' },
  toothbrush: { de: 'f', ru: 'f' },
};

export function hasGrammar(entry: VocabEntry): boolean {
  return entry.key in GRAMMAR;
}

// Farbe nur, wenn sie für dieses Wort plausibel ist.
export function plausibleColor(entry: VocabEntry, color: ColorName | null): ColorName | null {
  const allowed = GRAMMAR[entry.key]?.colors;
  return color && allowed?.includes(color) ? color : null;
}

export function canCount(entry: VocabEntry): boolean {
  return Boolean(GRAMMAR[entry.key]?.count);
}

export function plausibleColors(entry: VocabEntry): ColorName[] {
  return GRAMMAR[entry.key]?.colors ?? [];
}

const DE_ARTICLES: Record<Gender, string> = { m: 'der', f: 'die', n: 'das', pl: 'die' };
const RU_FORM_INDEX: Record<Gender, number> = { m: 0, f: 1, n: 2, pl: 3 };

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// "der blaue Himmel" / "the blue sky" / "голубое небо"
export function colorPhrase(entry: VocabEntry, color: ColorName, language: LanguageCode): string | null {
  const grammar = GRAMMAR[entry.key];
  if (!grammar) return null;
  const word = entry.translations[language].word;
  const colorWords = COLOR_WORDS[color];
  switch (language) {
    case 'de': {
      const ending = grammar.de === 'pl' ? 'en' : 'e';
      return `${DE_ARTICLES[grammar.de]} ${colorWords.deStem}${ending} ${word}`;
    }
    case 'en':
      return `the ${colorWords.en} ${word}`;
    case 'ru':
      return `${colorWords.ru[RU_FORM_INDEX[grammar.ru]]} ${word}`;
  }
}

// "Der Himmel ist blau." / "The sky is blue." / "Небо голубое."
export function colorSentence(entry: VocabEntry, color: ColorName, language: LanguageCode): string | null {
  const grammar = GRAMMAR[entry.key];
  if (!grammar) return null;
  const word = entry.translations[language].word;
  const colorWords = COLOR_WORDS[color];
  switch (language) {
    case 'de':
      return `${capitalize(DE_ARTICLES[grammar.de])} ${word} ${grammar.de === 'pl' ? 'sind' : 'ist'} ${colorWords.de}.`;
    case 'en':
      return `The ${word} ${grammar.enPlural ? 'are' : 'is'} ${colorWords.en}.`;
    case 'ru':
      return `${capitalize(word)} ${colorWords.ru[RU_FORM_INDEX[grammar.ru]]}.`;
  }
}

const POSITION_WORDS: Record<PhotoPosition, Record<LanguageCode, string>> = {
  left: { de: 'links', en: 'on the left', ru: 'слева' },
  right: { de: 'rechts', en: 'on the right', ru: 'справа' },
  top: { de: 'oben', en: 'at the top', ru: 'вверху' },
  bottom: { de: 'unten', en: 'at the bottom', ru: 'внизу' },
};

export const OPPOSITE_POSITION: Record<PhotoPosition, PhotoPosition> = {
  left: 'right',
  right: 'left',
  top: 'bottom',
  bottom: 'top',
};

// "Das Boot ist links." / "The boat is on the left." / "Лодка слева."
export function positionSentence(entry: VocabEntry, position: PhotoPosition, language: LanguageCode): string | null {
  const grammar = GRAMMAR[entry.key];
  if (!grammar) return null;
  const word = entry.translations[language].word;
  const where = POSITION_WORDS[position][language];
  switch (language) {
    case 'de':
      return `${capitalize(DE_ARTICLES[grammar.de])} ${word} ${grammar.de === 'pl' ? 'sind' : 'ist'} ${where}.`;
    case 'en':
      return `The ${word} ${grammar.enPlural ? 'are' : 'is'} ${where}.`;
    case 'ru':
      return `${capitalize(word)} ${where}.`;
  }
}

const DE_NUMBERS = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs'];
const EN_NUMBERS = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
const RU_NUMBERS = ['', 'один', 'два', 'три', 'четыре', 'пять', 'шесть'];

export const MIN_COUNT = 2;
export const MAX_COUNT = 6;

// "Auf dem Foto sind drei Hunde." / "There are three dogs in the photo." /
// "На фото три собаки."
export function countSentence(entry: VocabEntry, amount: number, language: LanguageCode): string | null {
  const grammar = GRAMMAR[entry.key];
  const forms = grammar?.count;
  if (!grammar || !forms || amount < MIN_COUNT || amount > MAX_COUNT) return null;
  switch (language) {
    case 'de':
      return `Auf dem Foto sind ${DE_NUMBERS[amount]} ${forms.de}.`;
    case 'en':
      return `There are ${EN_NUMBERS[amount]} ${forms.en} in the photo.`;
    case 'ru': {
      const numeral = amount === 2 && grammar.ru === 'f' ? 'две' : RU_NUMBERS[amount];
      const noun = amount <= 4 ? forms.ruGenSg : forms.ruGenPl;
      return `На фото ${numeral} ${noun}.`;
    }
  }
}

// Eindeutige Lage eines Markers im Foto, sonst null.
export function positionOf(marker: { x: number; y: number }): PhotoPosition | null {
  const candidates: { position: PhotoPosition; strength: number }[] = [];
  if (marker.x < 0.3) candidates.push({ position: 'left', strength: 0.3 - marker.x });
  if (marker.x > 0.7) candidates.push({ position: 'right', strength: marker.x - 0.7 });
  if (marker.y < 0.25) candidates.push({ position: 'top', strength: 0.25 - marker.y });
  if (marker.y > 0.75) candidates.push({ position: 'bottom', strength: marker.y - 0.75 });
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.strength - a.strength);
  return candidates[0].position;
}
