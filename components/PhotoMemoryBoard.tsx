// Klassisches Foto-Memory: ein quadratisches Raster verdeckter Karten, je
// zwei zeigen dasselbe Foto. Unterstützt 1 Spieler (löst allein, Punkte sind
// die gefundenen Paare) oder 2 Spieler abwechselnd (klassische Memory-Regel:
// richtiges Paar = Punkt + nochmal dran, falsches Paar = nächster Spieler).
import React, { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { MEMORY_GRID_GAP, MemoryCardItem } from '../services/memoryGameService';
import { MemoryPlayer } from '../types/games';
import { colors, radius, spacing, typography } from '../theme';

export { MEMORY_GRID_GAP };

export interface MemoryGameResult {
  // Parallel zu players - gefundene Paare je Spieler.
  scores: number[];
  // Bei 2 Spielern: Index des Spielers mit den meisten Paaren, null bei
  // Gleichstand. Bei nur 1 Spieler immer null (kein Gegner zum Vergleichen).
  winnerIndex: number | null;
  moveCount: number;
  mismatchCount: number;
  elapsedMs: number;
}

interface PhotoMemoryBoardProps {
  cards: MemoryCardItem[];
  players: MemoryPlayer[];
  onFinished: (result: MemoryGameResult) => void;
}

// Kurze Pause, bevor zwei nicht passende Karten wieder verdeckt werden, damit
// man sie noch sehen kann.
const MISMATCH_DELAY_MS = 900;
// Farben zur Unterscheidung der Spieler:innen (Avatar, Punktzahl, aktiver
// Rahmen) - zyklisch, falls es künftig mal mehr als 2 Spieler:innen gibt.
const PLAYER_COLORS = [colors.primary, colors.favorite];

export function PhotoMemoryBoard({ cards, players, onFinished }: PhotoMemoryBoardProps) {
  const gridSize = Math.round(Math.sqrt(cards.length));
  const totalPairs = cards.length / 2;

  const [containerWidth, setContainerWidth] = useState(0);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<Set<string>>(new Set());
  const [isChecking, setIsChecking] = useState(false);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [scores, setScores] = useState<number[]>(() => players.map(() => 0));
  const moveCountRef = useRef(0);
  const mismatchCountRef = useRef(0);
  const startedAtRef = useRef(Date.now());
  const hasFinishedRef = useRef(false);

  const isMultiplayer = players.length > 1;
  const isComplete = matchedPairIds.size === totalPairs;

  useEffect(() => {
    if (isComplete && !hasFinishedRef.current) {
      hasFinishedRef.current = true;
      let winnerIndex: number | null = null;
      if (isMultiplayer) {
        const maxScore = Math.max(...scores);
        const leaders = scores.filter((score) => score === maxScore);
        winnerIndex = leaders.length === 1 ? scores.indexOf(maxScore) : null;
      }
      onFinished({
        scores,
        winnerIndex,
        moveCount: moveCountRef.current,
        mismatchCount: mismatchCountRef.current,
        elapsedMs: Date.now() - startedAtRef.current,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isComplete]);

  function handleLayout(event: LayoutChangeEvent) {
    setContainerWidth(event.nativeEvent.layout.width);
  }

  function handleCardPress(index: number) {
    if (isChecking || flippedIndices.includes(index)) return;
    if (matchedPairIds.has(cards[index].pairId)) return;
    if (flippedIndices.length >= 2) return;

    const nextFlipped = [...flippedIndices, index];
    setFlippedIndices(nextFlipped);
    if (nextFlipped.length < 2) return;

    moveCountRef.current += 1;
    const [firstIndex, secondIndex] = nextFlipped;
    const isMatch = cards[firstIndex].pairId === cards[secondIndex].pairId;

    if (isMatch) {
      setMatchedPairIds((previous) => new Set(previous).add(cards[firstIndex].pairId));
      setScores((previous) => previous.map((score, index) => (index === currentPlayerIndex ? score + 1 : score)));
      setFlippedIndices([]);
      // Richtig geraten: derselbe Spieler bleibt dran (klassische Memory-Regel).
    } else {
      mismatchCountRef.current += 1;
      setIsChecking(true);
      setTimeout(() => {
        setFlippedIndices([]);
        setIsChecking(false);
        if (isMultiplayer) {
          setCurrentPlayerIndex((previous) => (previous + 1) % players.length);
        }
      }, MISMATCH_DELAY_MS);
    }
  }

  const cellSize = containerWidth > 0 ? (containerWidth - (gridSize - 1) * MEMORY_GRID_GAP) / gridSize : 0;

  return (
    <View style={styles.container}>
      <View style={styles.scoreRow}>
        {players.map((player, index) => {
          const isActive = isMultiplayer && index === currentPlayerIndex;
          const accentColor = PLAYER_COLORS[index % PLAYER_COLORS.length];
          const initial = player.name.trim().charAt(0).toUpperCase() || '?';

          return (
            <View
              key={player.name + index}
              style={[styles.playerCard, { borderColor: isActive ? accentColor : 'transparent' }]}
              accessibilityLabel={isActive ? `${player.name} ist am Zug` : player.name}
            >
              <View style={[styles.avatar, { backgroundColor: accentColor }]}>
                <Text style={styles.avatarText}>{initial}</Text>
              </View>
              <View style={styles.playerInfo}>
                <Text style={styles.playerName} numberOfLines={1}>
                  {player.name}
                </Text>
                <Text style={[styles.playerScore, { color: accentColor }]}>
                  {scores[index]}
                  <Text style={styles.playerScoreUnit}> {scores[index] === 1 ? 'Paar' : 'Paare'}</Text>
                </Text>
              </View>
              {isActive && (
                <View style={[styles.turnDot, { backgroundColor: accentColor }]}>
                  <Ionicons name="play" size={9} color={colors.textOnPrimary} />
                </View>
              )}
            </View>
          );
        })}
      </View>

      <View style={styles.grid} onLayout={handleLayout}>
        {cellSize > 0 &&
          cards.map((card, index) => {
            const isMatched = matchedPairIds.has(card.pairId);
            const isFaceUp = isMatched || flippedIndices.includes(index);

            return (
              <Pressable
                key={card.id}
                style={[
                  styles.card,
                  { width: cellSize, height: cellSize },
                  isMatched && styles.cardMatched,
                ]}
                onPress={() => handleCardPress(index)}
                disabled={isFaceUp}
                accessibilityRole="button"
                accessibilityLabel={isFaceUp ? 'Aufgedeckte Karte' : 'Verdeckte Karte'}
              >
                {isFaceUp ? (
                  <Image source={{ uri: card.uri }} style={styles.cardImage} contentFit="cover" />
                ) : (
                  <View style={styles.cardBack}>
                    <Ionicons name="image-outline" size={Math.min(28, cellSize * 0.4)} color={colors.textSecondary} />
                  </View>
                )}
              </Pressable>
            );
          })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: spacing.md,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  playerCard: {
    flex: 1,
    maxWidth: 220,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textOnPrimary,
  },
  playerInfo: {
    flexShrink: 1,
  },
  playerName: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  playerScore: {
    ...typography.heading,
    fontSize: 20,
    fontWeight: '800',
  },
  playerScoreUnit: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  turnDot: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 2,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: MEMORY_GRID_GAP,
  },
  card: {
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardMatched: {
    borderColor: colors.success,
    borderWidth: 2,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardBack: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
