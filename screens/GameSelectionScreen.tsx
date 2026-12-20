// Zwischenschritt nach der Fotoquellen-Auswahl: welches Spiel gespielt wird,
// mit wie vielen Spielern - 1 Spieler löst allein, 2 Spieler spielen
// abwechselnd gegeneinander, jeweils mit eigenem Namen für die Punkteanzeige
// im Spiel (gilt nur für Memory) - und je nach Spiel die passende
// Zusatz-Konfiguration: bei Memory die Rastergröße (begrenzt auf das, was
// Fotoquelle und Bildschirm hergeben), bei Vokabeln die Sprachen und die
// Anzahl der Fotos pro Runde.
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { GameId, MemoryPlayer } from '../types/games';
import { RootStackParamList } from '../types/navigation';
import { getProfile } from '../db/profileRepository';
import { LANGUAGE_OPTIONS, LanguageCode } from '../types/vocab';
import {
  BOARD_HORIZONTAL_PADDING,
  CANDIDATE_GRID_SIZES,
  fetchMemoryPhotoPool,
  getSelectableGridSizes,
  MEMORY_GRID_GAP,
} from '../services/memoryGameService';
import { colors, radius, spacing, typography, MIN_TOUCH_TARGET } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'GameSelection'>;

interface GameOption {
  id: GameId;
  title: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}

// Weitere Spiele werden hier einfach als zusätzlicher Eintrag ergänzt.
const GAMES: GameOption[] = [
  { id: 'memory', title: 'Memory', icon: 'grid-outline' },
  { id: 'vocab', title: 'Vokabeln', icon: 'language-outline' },
];

type PlayerCount = 1 | 2;
// Wie viele Fotos eine Vokabel-Runde zeigt - 10 ist für "mal eben
// zwischendurch" eine gute Standardlänge, lässt sich aber frei anpassen.
const PHOTO_COUNT_OPTIONS = [5, 10, 15, 20];
const DEFAULT_VOCAB_PHOTO_COUNT = 10;

export function GameSelectionScreen({ route, navigation }: Props) {
  const { source } = route.params;
  const { width } = useWindowDimensions();
  const [selectedGame, setSelectedGame] = useState<GameId>(GAMES[0].id);
  const [playerCount, setPlayerCount] = useState<PlayerCount>(1);
  const [player1Name, setPlayer1Name] = useState('');
  const [player2Name, setPlayer2Name] = useState('');

  // Rastergröße für Memory: wird erst wählbar, sobald bekannt ist, wie viele
  // unterschiedliche Fotos die Quelle überhaupt hergibt.
  const [photoCount, setPhotoCount] = useState<number | null>(null);
  const [gridSize, setGridSize] = useState<number | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let isCancelled = false;
    setPhotoCount(null);
    setLoadError(false);

    fetchMemoryPhotoPool(source)
      .then((pool) => {
        if (!isCancelled) setPhotoCount(pool.length);
      })
      .catch((error) => {
        console.error('Foto-Anzahl für Memory konnte nicht ermittelt werden:', error);
        if (!isCancelled) setLoadError(true);
      });

    return () => {
      isCancelled = true;
    };
  }, [source]);

  const selectableGridSizes =
    photoCount === null ? [] : getSelectableGridSizes(width - BOARD_HORIZONTAL_PADDING, MEMORY_GRID_GAP, photoCount);

  // Vorschlag "so viele Bilder wie möglich" als Default, sobald die Auswahl
  // feststeht - danach darf die Spieler:in jederzeit ein kleineres Raster
  // wählen, ohne dass der Vorschlag sie überschreibt.
  useEffect(() => {
    if (gridSize === null && selectableGridSizes.length > 0) {
      setGridSize(selectableGridSizes[selectableGridSizes.length - 1]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectableGridSizes.join(',')]);

  // Sprach-Einstellungen fürs Vokabel-Lernspiel: Vorschlag kommt aus dem
  // Profil (siehe Einstellungen), ist hier aber nur für diese Runde änderbar.
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [vocabHomeLanguage, setVocabHomeLanguage] = useState<LanguageCode>('de');
  const [vocabTargetLanguages, setVocabTargetLanguages] = useState<LanguageCode[]>(['en']);
  const [vocabPhotoCount, setVocabPhotoCount] = useState(DEFAULT_VOCAB_PHOTO_COUNT);

  useEffect(() => {
    let isActive = true;
    getProfile().then((profile) => {
      if (!isActive) return;
      setVocabHomeLanguage(profile.homeLanguage);
      setVocabTargetLanguages(profile.targetLanguages);
      setIsProfileLoading(false);
    });
    return () => {
      isActive = false;
    };
  }, []);

  // Hauptsprache und Ziel-Sprachen dürfen sich nie überschneiden (siehe auch
  // SettingsScreen) - sonst müsste man z. B. "Deutsch lernen", während
  // Deutsch gleichzeitig die Hauptsprache ist.
  function handleSelectVocabHomeLanguage(code: LanguageCode) {
    setVocabHomeLanguage(code);
    setVocabTargetLanguages((previous) => previous.filter((language) => language !== code));
  }

  // Mindestens eine Ziel-Sprache muss übrig bleiben, sonst ließe sich die
  // Runde nicht sinnvoll starten.
  function handleToggleVocabTargetLanguage(code: LanguageCode) {
    setVocabTargetLanguages((previous) => {
      if (previous.includes(code)) {
        return previous.length > 1 ? previous.filter((language) => language !== code) : previous;
      }
      return [...previous, code];
    });
  }

  function handleStart() {
    if (selectedGame === 'memory') {
      if (gridSize === null) return;
      const players: MemoryPlayer[] = [{ name: player1Name.trim() || 'Spieler 1' }];
      if (playerCount === 2) {
        players.push({ name: player2Name.trim() || 'Spieler 2' });
      }
      navigation.navigate('MemoryGame', { source, players, gridSize });
      return;
    }

    if (selectedGame === 'vocab') {
      if (isProfileLoading || vocabTargetLanguages.length === 0) return;
      navigation.navigate('VocabGame', {
        source,
        homeLanguage: vocabHomeLanguage,
        targetLanguages: vocabTargetLanguages,
        photoCount: vocabPhotoCount,
      });
    }
  }

  const isMemorySelected = selectedGame === 'memory';
  const isVocabSelected = selectedGame === 'vocab';
  const canStart = isMemorySelected
    ? gridSize !== null
    : !isVocabSelected || (!isProfileLoading && vocabTargetLanguages.length > 0);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.titleRow}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Zurück zur Fotoquellen-Auswahl"
              hitSlop={spacing.sm}
            >
              <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
            </Pressable>
            <Text style={styles.title} accessibilityRole="header">
              Welches Spiel?
            </Text>
            <View style={styles.titleSpacer} />
          </View>

          <View style={styles.gameGrid}>
            {GAMES.map((game) => {
              const isSelected = game.id === selectedGame;
              return (
                <Pressable
                  key={game.id}
                  style={[styles.gameTile, isSelected && styles.gameTileSelected]}
                  onPress={() => setSelectedGame(game.id)}
                  accessibilityRole="button"
                  accessibilityLabel={game.title}
                  accessibilityState={{ selected: isSelected }}
                >
                  <View style={[styles.iconCircle, isSelected && styles.iconCircleSelected]}>
                    <Ionicons name={game.icon} size={28} color={isSelected ? colors.textOnPrimary : colors.primary} />
                  </View>
                  <Text style={styles.gameTileTitle}>{game.title}</Text>
                </Pressable>
              );
            })}
          </View>

          {isMemorySelected && (
            <View style={styles.gridSection}>
              <Text style={styles.sectionLabel}>Rastergröße</Text>

              {loadError ? (
                <Text style={styles.gridHintText}>
                  Fotos konnten nicht geladen werden. Bitte Fotoquelle erneut auswählen.
                </Text>
              ) : photoCount === null ? (
                <View style={styles.gridLoadingRow}>
                  <ActivityIndicator color={colors.primary} />
                  <Text style={styles.gridHintText}>Fotos werden geprüft …</Text>
                </View>
              ) : selectableGridSizes.length === 0 ? (
                <Text style={styles.gridHintText}>
                  Zu wenige Fotos für Memory. Bitte eine Fotoquelle mit mindestens 4 Fotos wählen.
                </Text>
              ) : (
                <View style={styles.gridChipRow}>
                  {CANDIDATE_GRID_SIZES.map((size) => {
                    const pairCount = (size * size) / 2;
                    const isSelectable = selectableGridSizes.includes(size);
                    const isSelected = gridSize === size;
                    return (
                      <Pressable
                        key={size}
                        style={[
                          styles.gridChip,
                          isSelected && styles.gridChipSelected,
                          !isSelectable && styles.gridChipDisabled,
                        ]}
                        onPress={() => isSelectable && setGridSize(size)}
                        disabled={!isSelectable}
                        accessibilityRole="button"
                        accessibilityLabel={`${size}×${size}, ${pairCount} Paare`}
                        accessibilityState={{ selected: isSelected, disabled: !isSelectable }}
                      >
                        <Text
                          style={[
                            styles.gridChipTitle,
                            isSelected && styles.gridChipTitleSelected,
                            !isSelectable && styles.gridChipTitleDisabled,
                          ]}
                        >
                          {size}×{size}
                        </Text>
                        <Text
                          style={[
                            styles.gridChipSubtitle,
                            isSelected && styles.gridChipSubtitleSelected,
                            !isSelectable && styles.gridChipTitleDisabled,
                          ]}
                        >
                          {pairCount} Paare
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          )}

          {isMemorySelected && (
            <View style={styles.playerSection}>
              <Text style={styles.sectionLabel}>Spieleranzahl</Text>
              <View style={styles.segmentRow}>
                <Pressable
                  style={[styles.segment, playerCount === 1 && styles.segmentActive]}
                  onPress={() => setPlayerCount(1)}
                  accessibilityRole="button"
                  accessibilityLabel="1 Spieler"
                  accessibilityState={{ selected: playerCount === 1 }}
                >
                  <Text style={[styles.segmentText, playerCount === 1 && styles.segmentTextActive]}>1 Spieler</Text>
                </Pressable>
                <Pressable
                  style={[styles.segment, playerCount === 2 && styles.segmentActive]}
                  onPress={() => setPlayerCount(2)}
                  accessibilityRole="button"
                  accessibilityLabel="2 Spieler"
                  accessibilityState={{ selected: playerCount === 2 }}
                >
                  <Text style={[styles.segmentText, playerCount === 2 && styles.segmentTextActive]}>2 Spieler</Text>
                </Pressable>
              </View>

              <TextInput
                style={styles.input}
                placeholder="Spieler 1"
                placeholderTextColor={colors.textSecondary}
                value={player1Name}
                onChangeText={setPlayer1Name}
                accessibilityLabel="Name von Spieler 1"
                returnKeyType="done"
              />
              {playerCount === 2 && (
                <TextInput
                  style={styles.input}
                  placeholder="Spieler 2"
                  placeholderTextColor={colors.textSecondary}
                  value={player2Name}
                  onChangeText={setPlayer2Name}
                  accessibilityLabel="Name von Spieler 2"
                  returnKeyType="done"
                />
              )}
            </View>
          )}

          {isVocabSelected && (
            <View style={styles.gridSection}>
              {isProfileLoading ? (
                <View style={styles.gridLoadingRow}>
                  <ActivityIndicator color={colors.primary} />
                  <Text style={styles.gridHintText}>Einstellungen werden geladen …</Text>
                </View>
              ) : (
                <>
                  <View>
                    <Text style={styles.sectionLabel}>Hauptsprache</Text>
                    <View style={styles.languageChipRow}>
                      {LANGUAGE_OPTIONS.map((option) => {
                        const isActive = vocabHomeLanguage === option.code;
                        return (
                          <Pressable
                            key={option.code}
                            style={[styles.languageChip, isActive && styles.languageChipActive]}
                            onPress={() => handleSelectVocabHomeLanguage(option.code)}
                            accessibilityRole="button"
                            accessibilityState={{ selected: isActive }}
                            accessibilityLabel={`Hauptsprache ${option.label}`}
                          >
                            <Text style={[styles.languageChipText, isActive && styles.languageChipTextActive]}>
                              {option.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>

                  <View>
                    <Text style={styles.sectionLabel}>Ziel-Sprache(n)</Text>
                    <View style={styles.languageChipRow}>
                      {LANGUAGE_OPTIONS.filter((option) => option.code !== vocabHomeLanguage).map((option) => {
                        const isActive = vocabTargetLanguages.includes(option.code);
                        return (
                          <Pressable
                            key={option.code}
                            style={[styles.languageChip, isActive && styles.languageChipActive]}
                            onPress={() => handleToggleVocabTargetLanguage(option.code)}
                            accessibilityRole="button"
                            accessibilityState={{ selected: isActive }}
                            accessibilityLabel={`Zielsprache ${option.label}`}
                          >
                            <Text style={[styles.languageChipText, isActive && styles.languageChipTextActive]}>
                              {option.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>

                  <View>
                    <Text style={styles.sectionLabel}>Anzahl Fotos</Text>
                    <View style={styles.gridChipRow}>
                      {PHOTO_COUNT_OPTIONS.map((count) => {
                        const isSelected = vocabPhotoCount === count;
                        return (
                          <Pressable
                            key={count}
                            style={[styles.gridChip, isSelected && styles.gridChipSelected]}
                            onPress={() => setVocabPhotoCount(count)}
                            accessibilityRole="button"
                            accessibilityLabel={`${count} Fotos`}
                            accessibilityState={{ selected: isSelected }}
                          >
                            <Text style={[styles.gridChipTitle, isSelected && styles.gridChipTitleSelected]}>
                              {count}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                </>
              )}
            </View>
          )}

          <Pressable
            style={[styles.startButton, !canStart && styles.startButtonDisabled]}
            onPress={handleStart}
            disabled={!canStart}
            accessibilityRole="button"
            accessibilityLabel="Spiel starten"
            accessibilityState={{ disabled: !canStart }}
          >
            <Text style={styles.startButtonText}>Spiel starten</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: spacing.xl,
    gap: spacing.xl,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    ...typography.title,
    fontSize: 24,
    color: colors.textPrimary,
  },
  titleSpacer: {
    width: 24,
  },
  gameGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  gameTile: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    gap: spacing.xs,
  },
  gameTileSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
    backgroundColor: colors.primarySoft,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    marginBottom: spacing.xs,
  },
  iconCircleSelected: {
    backgroundColor: colors.primary,
  },
  gameTileTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  gridSection: {
    gap: spacing.md,
  },
  gridLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  gridHintText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  gridChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  gridChip: {
    minWidth: 76,
    minHeight: MIN_TOUCH_TARGET,
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    gap: 2,
  },
  gridChipSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
    backgroundColor: colors.primarySoft,
  },
  gridChipDisabled: {
    backgroundColor: colors.background,
    borderColor: colors.border,
  },
  gridChipTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  gridChipTitleSelected: {
    color: colors.primary,
  },
  gridChipTitleDisabled: {
    color: colors.textSecondary,
  },
  gridChipSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  gridChipSubtitleSelected: {
    color: colors.primary,
  },
  languageChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  languageChip: {
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
  },
  languageChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  languageChipText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  languageChipTextActive: {
    color: colors.primaryDark,
  },
  playerSection: {
    gap: spacing.md,
  },
  sectionLabel: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  segmentRow: {
    flexDirection: 'row',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xs / 2,
    gap: spacing.xs,
  },
  segment: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  segmentActive: {
    backgroundColor: colors.primary,
  },
  segmentText: {
    ...typography.button,
    fontSize: 15,
    color: colors.textPrimary,
  },
  segmentTextActive: {
    color: colors.textOnPrimary,
  },
  input: {
    ...typography.body,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    color: colors.textPrimary,
    paddingHorizontal: spacing.md,
  },
  startButton: {
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  startButtonDisabled: {
    backgroundColor: colors.border,
  },
  startButtonText: {
    ...typography.button,
    color: colors.textOnPrimary,
  },
});
