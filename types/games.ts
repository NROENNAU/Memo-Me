// Typen rund um die Spielauswahl: welche Spiele es gibt und wie eine
// Spielerrunde (ein oder zwei Spieler mit Namen) aufgebaut ist.

// Eindeutige Kennung eines Spiels - Grundlage für die Kachelauswahl im
// GameSelectionScreen: Memory, Vokabeln und der Kinder-/Sprachmodus.
export type GameId = 'memory' | 'vocab' | 'language';

export interface MemoryPlayer {
  name: string;
}

// Wann eine Vokabel-Runde endet: nach einer Anzahl Fotos oder sobald eine
// Anzahl neuer Wörter gelernt ist.
export type VocabGoal = { type: 'photos'; count: number } | { type: 'newWords'; count: number };
