// Farbwörter für das Vokabelspiel: bestimmt aus der mittleren Farbe eines
// Bereichs (siehe detectObjects, Feld "color") einen Farbnamen und liefert
// ihn in jeder Sprache - prädikativ ("blau") und attributiv ("blaue").
import { ColorName, LanguageCode } from '../../types/vocab';

// Russisch nach Genus: [männlich, weiblich, sächlich, Plural].
type RussianForms = [string, string, string, string];

interface ColorWords {
  de: string;
  // Stamm für die attributive Form ("blau" -> "blaue"/"blauen").
  deStem: string;
  en: string;
  ru: RussianForms;
}

export const COLOR_WORDS: Record<ColorName, ColorWords> = {
  black: { de: 'schwarz', deStem: 'schwarz', en: 'black', ru: ['чёрный', 'чёрная', 'чёрное', 'чёрные'] },
  white: { de: 'weiß', deStem: 'weiß', en: 'white', ru: ['белый', 'белая', 'белое', 'белые'] },
  grey: { de: 'grau', deStem: 'grau', en: 'grey', ru: ['серый', 'серая', 'серое', 'серые'] },
  red: { de: 'rot', deStem: 'rot', en: 'red', ru: ['красный', 'красная', 'красное', 'красные'] },
  orange: {
    de: 'orange',
    deStem: 'orangefarben',
    en: 'orange',
    ru: ['оранжевый', 'оранжевая', 'оранжевое', 'оранжевые'],
  },
  yellow: { de: 'gelb', deStem: 'gelb', en: 'yellow', ru: ['жёлтый', 'жёлтая', 'жёлтое', 'жёлтые'] },
  green: { de: 'grün', deStem: 'grün', en: 'green', ru: ['зелёный', 'зелёная', 'зелёное', 'зелёные'] },
  lightblue: {
    de: 'hellblau',
    deStem: 'hellblau',
    en: 'light blue',
    ru: ['голубой', 'голубая', 'голубое', 'голубые'],
  },
  blue: { de: 'blau', deStem: 'blau', en: 'blue', ru: ['синий', 'синяя', 'синее', 'синие'] },
  turquoise: {
    de: 'türkis',
    deStem: 'türkisfarben',
    en: 'turquoise',
    ru: ['бирюзовый', 'бирюзовая', 'бирюзовое', 'бирюзовые'],
  },
  purple: {
    de: 'lila',
    deStem: 'lilafarben',
    en: 'purple',
    ru: ['фиолетовый', 'фиолетовая', 'фиолетовое', 'фиолетовые'],
  },
  pink: { de: 'rosa', deStem: 'rosafarben', en: 'pink', ru: ['розовый', 'розовая', 'розовое', 'розовые'] },
  brown: {
    de: 'braun',
    deStem: 'braun',
    en: 'brown',
    ru: ['коричневый', 'коричневая', 'коричневое', 'коричневые'],
  },
};

export const ALL_COLORS = Object.keys(COLOR_WORDS) as ColorName[];

export function colorWord(color: ColorName, language: LanguageCode): string {
  const words = COLOR_WORDS[color];
  if (language === 'ru') return words.ru[0];
  return words[language];
}

// Ordnet eine mittlere Farbe einem Farbnamen zu - oder null, wenn sie zu
// uneindeutig ist (z. B. ein schmutziges Oliv im Schatten). Lieber kein
// Farbwort als ein falsches.
export function nameColor(rgb: number[] | undefined): ColorName | null {
  if (!rgb || rgb.length < 3) return null;
  const [r, g, b] = rgb.map((value) => Math.min(255, Math.max(0, value)) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const value = max;
  const saturation = max === 0 ? 0 : (max - min) / max;

  if (value < 0.18) return 'black';
  if (saturation < 0.12) {
    if (value > 0.8) return 'white';
    if (value > 0.3) return 'grey';
    return null;
  }

  let hue = 0;
  const delta = max - min;
  if (max === r) hue = 60 * (((g - b) / delta) % 6);
  else if (max === g) hue = 60 * ((b - r) / delta + 2);
  else hue = 60 * ((r - g) / delta + 4);
  if (hue < 0) hue += 360;

  if (hue >= 340 || hue < 12) return value < 0.45 ? 'brown' : 'red';
  if (hue < 40) return value < 0.6 || saturation < 0.45 ? 'brown' : 'orange';
  if (hue < 68) {
    if (value < 0.45) return null;
    return saturation < 0.3 ? null : 'yellow';
  }
  if (hue < 160) return 'green';
  if (hue < 195) return 'turquoise';
  if (hue < 255) return value > 0.7 && saturation < 0.45 ? 'lightblue' : 'blue';
  if (hue < 290) return 'purple';
  return 'pink';
}
