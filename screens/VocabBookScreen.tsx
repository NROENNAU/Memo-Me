// Vokabelbuch: alle Wörter, die man schon gelernt hat - jedes mit dem
// eigenen Foto, auf dem man es entdeckt hat, und dem Lernstand
// (in Übung / sitzt). Antippen zeigt Foto, Marker und Vokabelkarte.
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import { VocabCard } from '../components/VocabCard';
import { getVocabEntry } from '../services/vocabDictionary';
import { loadProgressMap, MASTERED_STAGE, MAX_STAGE } from '../services/vocabProgress';
import { RootStackParamList } from '../types/navigation';
import { VocabEntry, VocabProgress } from '../types/vocab';
import { colors, radius, spacing, typography, MIN_TOUCH_TARGET } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'VocabBook'>;

type Filter = 'all' | 'practicing' | 'mastered';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Alle' },
  { id: 'practicing', label: 'In Übung' },
  { id: 'mastered', label: 'Sitzt' },
];

interface BookWord {
  entry: VocabEntry;
  // Schwächste Stufe über die Ziel-Sprachen: ein Wort "sitzt" erst, wenn es
  // in allen gelernten Sprachen sitzt.
  stage: number;
  firstSeenAt: number;
  photoUri: string | null;
  marker: { x: number; y: number } | null;
}

export function VocabBookScreen({ route, navigation }: Props) {
  const { homeLanguage, targetLanguages } = route.params;
  const [words, setWords] = useState<BookWord[] | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [selected, setSelected] = useState<BookWord | null>(null);

  useEffect(() => {
    let isActive = true;
    loadProgressMap()
      .then((progress) => {
        const byKey = new Map<string, VocabProgress[]>();
        for (const item of progress.values()) {
          if (!targetLanguages.includes(item.language)) continue;
          const list = byKey.get(item.key) ?? [];
          list.push(item);
          byKey.set(item.key, list);
        }
        const result: BookWord[] = [];
        for (const [key, list] of byKey) {
          const entry = getVocabEntry(key);
          if (!entry) continue;
          const withPhoto = list.find((item) => item.photoUri);
          result.push({
            entry,
            stage: Math.min(...list.map((item) => item.stage)),
            firstSeenAt: Math.min(...list.map((item) => item.firstSeenAt)),
            photoUri: withPhoto?.photoUri ?? null,
            marker:
              withPhoto && withPhoto.markerX !== null && withPhoto.markerY !== null
                ? { x: withPhoto.markerX, y: withPhoto.markerY }
                : null,
          });
        }
        result.sort((a, b) => b.firstSeenAt - a.firstSeenAt);
        if (isActive) setWords(result);
      })
      .catch((error) => {
        console.error('Vokabelbuch konnte nicht geladen werden:', error);
        if (isActive) setWords([]);
      });
    return () => {
      isActive = false;
    };
  }, [targetLanguages]);

  const mastered = words?.filter((word) => word.stage >= MASTERED_STAGE).length ?? 0;
  const practicing = (words?.length ?? 0) - mastered;

  const visibleWords = useMemo(() => {
    if (!words) return [];
    if (filter === 'mastered') return words.filter((word) => word.stage >= MASTERED_STAGE);
    if (filter === 'practicing') return words.filter((word) => word.stage < MASTERED_STAGE);
    return words;
  }, [filter, words]);

  function renderStageDots(stage: number) {
    return (
      <View style={styles.dots} accessibilityLabel={`Lernstufe ${stage} von ${MAX_STAGE}`}>
        {Array.from({ length: MAX_STAGE }, (_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index < stage && styles.dotFilled,
              index < stage && stage >= MASTERED_STAGE && styles.dotMastered,
            ]}
          />
        ))}
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.titleRow}>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Zurück"
          hitSlop={spacing.sm}
        >
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.title} accessibilityRole="header">
          Mein Vokabelbuch
        </Text>
        <View style={styles.titleSpacer} />
      </View>

      {words === null ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : words.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="book-outline" size={40} color={colors.textSecondary} />
          <Text style={styles.emptyText}>
            Noch keine Wörter. Spiel eine Vokabel-Runde - jedes Wort, das du auf deinen Fotos entdeckst, landet hier.
          </Text>
        </View>
      ) : (
        <>
          <Text style={styles.summary}>
            {words.length} Wörter · {practicing} in Übung · {mastered} sitzen
          </Text>
          <View style={styles.filterRow}>
            {FILTERS.map((option) => {
              const isActive = filter === option.id;
              return (
                <Pressable
                  key={option.id}
                  style={[styles.filterChip, isActive && styles.filterChipActive]}
                  onPress={() => setFilter(option.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isActive }}
                >
                  <Text style={[styles.filterText, isActive && styles.filterTextActive]}>{option.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <FlatList
            data={visibleWords}
            keyExtractor={(word) => word.entry.key}
            contentContainerStyle={styles.list}
            renderItem={({ item: word }) => (
              <Pressable
                style={styles.row}
                onPress={() => setSelected(word)}
                accessibilityRole="button"
                accessibilityLabel={word.entry.translations[homeLanguage].word}
              >
                {word.photoUri ? (
                  <ExpoImage source={{ uri: word.photoUri }} style={styles.thumb} contentFit="cover" />
                ) : (
                  <View style={[styles.thumb, styles.thumbEmpty]}>
                    <Ionicons name="image-outline" size={20} color={colors.textSecondary} />
                  </View>
                )}
                <View style={styles.rowText}>
                  <Text style={styles.rowWord}>{word.entry.translations[homeLanguage].word}</Text>
                  <Text style={styles.rowTranslation} numberOfLines={1}>
                    {targetLanguages.map((language) => word.entry.translations[language].word).join(' · ')}
                  </Text>
                </View>
                {renderStageDots(word.stage)}
              </Pressable>
            )}
          />
        </>
      )}

      <Modal visible={selected !== null} transparent animationType="fade" onRequestClose={() => setSelected(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setSelected(null)}>
          {selected && (
            <Pressable style={styles.modalCard} onPress={() => undefined}>
              {selected.photoUri && (
                <View style={styles.modalPhoto}>
                  <ExpoImage source={{ uri: selected.photoUri }} style={styles.modalImage} contentFit="contain" />
                  {selected.marker && (
                    <View
                      style={[
                        styles.marker,
                        { left: `${selected.marker.x * 100}%`, top: `${selected.marker.y * 100}%` },
                      ]}
                    >
                      <Ionicons name="language-outline" size={16} color="#FFFFFF" />
                    </View>
                  )}
                </View>
              )}
              <VocabCard entry={selected.entry} homeLanguage={homeLanguage} targetLanguages={targetLanguages} />
              <Pressable
                style={styles.closeButton}
                onPress={() => setSelected(null)}
                accessibilityRole="button"
                accessibilityLabel="Schließen"
              >
                <Text style={styles.closeButtonText}>Schließen</Text>
              </Pressable>
            </Pressable>
          )}
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  title: {
    ...typography.heading,
    color: colors.textPrimary,
    flex: 1,
    textAlign: 'center',
  },
  titleSpacer: {
    width: 24,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  summary: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
    paddingHorizontal: spacing.lg,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  filterChip: {
    minHeight: 36,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  filterTextActive: {
    color: colors.textOnPrimary,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: radius.sm ?? 8,
    backgroundColor: colors.background,
  },
  thumbEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
  },
  rowWord: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  rowTranslation: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  dots: {
    flexDirection: 'row',
    gap: 3,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  dotFilled: {
    backgroundColor: colors.primary,
  },
  dotMastered: {
    backgroundColor: colors.success,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: spacing.md,
    maxHeight: '90%',
  },
  modalPhoto: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  modalImage: {
    width: '100%',
    height: '100%',
  },
  marker: {
    position: 'absolute',
    width: 30,
    height: 30,
    marginLeft: -15,
    marginTop: -15,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: 'rgba(124, 92, 230, 0.6)',
  },
  closeButton: {
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  closeButtonText: {
    ...typography.button,
    color: colors.textPrimary,
  },
});
