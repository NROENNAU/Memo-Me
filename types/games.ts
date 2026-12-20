// Typen rund um die Spielauswahl: welche Spiele es gibt und wie eine
// Spielerrunde (ein oder zwei Spieler mit Namen) aufgebaut ist.

// Eindeutige Kennung eines Spiels - Grundlage für die Kachelauswahl im
// GameSelectionScreen. Memory und der Sprachmodus, weitere Spiele werden hier ergänzt.
export type GameId = 'memory' | 'language';

export interface MemoryPlayer {
  name: string;
}
