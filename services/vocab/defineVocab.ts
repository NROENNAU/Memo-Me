import { LanguageCode, VocabEntry } from '../../types/vocab';

// [Wort, Beispielsatz 1, Beispielsatz 2, ...] in einer Sprache. Die
// Beispielsätze stehen in allen Sprachen eines Eintrags in derselben
// Reihenfolge - Satz i ist überall derselbe Satz.
type Line = [word: string, ...examples: string[]];

export function vocab(key: string, aliases: string[], lines: Record<LanguageCode, Line>): VocabEntry {
  const translations = {} as VocabEntry['translations'];
  for (const language of Object.keys(lines) as LanguageCode[]) {
    const [word, ...examples] = lines[language];
    translations[language] = { word, examples };
  }
  return { key, aliases, translations };
}
