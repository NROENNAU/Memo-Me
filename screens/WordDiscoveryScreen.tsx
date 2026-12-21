// "Fotos entdecken": zeigt eigene Fotos mit antippbaren Wort-Schildern in der
// Lernsprache. Antippen liest das Wort vor und zeigt Umschrift, deutsche
// Bedeutung und auf Wunsch einen KI-Beispielsatz - alles auf dem Gerät.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../types/navigation';
import { colors, radius, spacing, typography } from '../theme';
import { InfoCard, languageStyles, PrimaryButton, ScreenHeader, SpeakButton } from '../components/language/LanguageUI';
import { CandidatePhoto, listCandidatePhotos } from '../services/mediaLibraryService';
import { shuffle } from '../services/quizService';
import { LEARNING_LANGUAGES } from '../services/languageConfig';
import {
  createAndSaveExample,
  DiscoveryPhoto,
  ExampleSentence,
  prepareDiscoveryPhoto,
  saveWordFromPhoto,
  speak,
  translateWords,
  WordEntry,
} from '../services/languageService';
import { findVocabulary } from '../db/vocabularyRepository';
import { getModelAvailability, transliterate } from '../modules/language-ai/src';

type Props = NativeStackScreenProps<RootStackParamList, 'WordDiscovery'>;

const CANDIDATE_POOL_SIZE = 60;

interface CurrentPhoto {
  photo: DiscoveryPhoto;
  entries: WordEntry[];
}

interface ExampleState {
  loading: boolean;
  sentence?: ExampleSentence;
  error?: string;
}

export function WordDiscoveryScreen({ route, navigation }: Props) {
  const { source, language } = route.params;
  const config = LEARNING_LANGUAGES[language];

  const candidatesRef = useRef<CandidatePhoto[]>([]);
  const pointerRef = useRef(0);
  const [current, setCurrent] = useState<CurrentPhoto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExhausted, setIsExhausted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<WordEntry | null>(null);
  const [examples, setExamples] = useState<Record<string, ExampleState>>({});
  const [collected, setCollected] = useState(0);
  const [modelAvailable, setModelAvailable] = useState(false);
  const [isSavingAll, setIsSavingAll] = useState(false);

  const loadNext = useCallback(async () => {
    setIsLoading(true);
    setSelected(null);
    setError(null);
    try {
      while (pointerRef.current < candidatesRef.current.length) {
        const candidate = candidatesRef.current[pointerRef.current];
        pointerRef.current += 1;
        let photo: DiscoveryPhoto | null = null;
        try {
          photo = await prepareDiscoveryPhoto(candidate);
        } catch (prepareError) {
          console.warn('Foto konnte nicht vorbereitet werden:', prepareError);
        }
        if (!photo) continue;

        const entries = await translateWords(photo.wordsEn, language);
        setCurrent({ photo, entries });
        // Bereits vorhandene Beispielsätze aus dem Wortbuch übernehmen.
        const known = await Promise.all(entries.map((entry) => findVocabulary(language, entry.wordEn)));
        setExamples((previous) => {
          const next = { ...previous };
          known.forEach((vocab, index) => {
            if (vocab?.example && !next[entries[index].wordEn]?.sentence) {
              next[entries[index].wordEn] = {
                loading: false,
                sentence: {
                  example: vocab.example,
                  exampleDe: vocab.exampleDe,
                  transliteration: config.usesTransliteration ? transliterate(vocab.example) : null,
                },
              };
            }
          });
          return next;
        });
        return;
      }
      setCurrent(null);
      setIsExhausted(true);
    } catch (loadError) {
      console.error('Wörter konnten nicht geladen werden:', loadError);
      setError('Die Übersetzung hat nicht geklappt. Prüfe auf der Sprach-Startseite, ob die Sprachpakete geladen sind.');
    } finally {
      setIsLoading(false);
    }
  }, [language, config.usesTransliteration]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [candidates, model] = await Promise.all([
          listCandidatePhotos(source, CANDIDATE_POOL_SIZE),
          getModelAvailability(),
        ]);
        if (cancelled) return;
        candidatesRef.current = shuffle(candidates);
        setModelAvailable(model === 'available');
        await loadNext();
      } catch (initError) {
        console.error('Fotos konnten nicht geladen werden:', initError);
        if (!cancelled) {
          setError('Die Fotos konnten nicht geladen werden.');
          setIsLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [source, loadNext]);

  function updateEntry(wordEn: string, vocabularyId: number) {
    setCurrent((previous) =>
      previous
        ? {
            ...previous,
            entries: previous.entries.map((entry) => (entry.wordEn === wordEn ? { ...entry, vocabularyId } : entry)),
          }
        : previous
    );
    setSelected((previous) => (previous && previous.wordEn === wordEn ? { ...previous, vocabularyId } : previous));
  }

  async function saveEntry(entry: WordEntry): Promise<number> {
    if (!current) throw new Error('Kein Foto geladen');
    const wasNew = entry.vocabularyId === null;
    const vocabularyId = await saveWordFromPhoto(entry, language, current.photo);
    updateEntry(entry.wordEn, vocabularyId);
    if (wasNew) setCollected((count) => count + 1);
    return vocabularyId;
  }

  function handleSelect(entry: WordEntry) {
    setSelected(entry);
    speak(entry.word, language);
  }

  async function handleSaveAll() {
    if (!current) return;
    setIsSavingAll(true);
    try {
      for (const entry of current.entries) {
        await saveEntry(entry);
      }
    } finally {
      setIsSavingAll(false);
    }
  }

  async function handleExample(entry: WordEntry) {
    setExamples((previous) => ({ ...previous, [entry.wordEn]: { loading: true } }));
    try {
      const vocabularyId = entry.vocabularyId ?? (await saveEntry(entry));
      const sentence = await createAndSaveExample(vocabularyId, entry.wordEn, language);
      setExamples((previous) => ({ ...previous, [entry.wordEn]: { loading: false, sentence } }));
      speak(sentence.example, language);
    } catch (exampleError) {
      console.error('Beispielsatz fehlgeschlagen:', exampleError);
      setExamples((previous) => ({
        ...previous,
        [entry.wordEn]: { loading: false, error: 'Kein Beispielsatz möglich. Ist Apple Intelligence aktiv?' },
      }));
    }
  }

  const selectedExample = selected ? examples[selected.wordEn] : undefined;
  const allSaved = current ? current.entries.every((entry) => entry.vocabularyId !== null) : false;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader
          title={`${config.flag} Entdecken`}
          onBack={() => navigation.goBack()}
          right={<Text style={styles.counter}>+{collected}</Text>}
        />

        {error ? <InfoCard tone="warning" text={error} /> : null}

        {isLoading && !current ? (
          <View style={styles.placeholder}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.placeholderText}>Suche Dinge auf deinen Fotos …</Text>
          </View>
        ) : null}

        {isExhausted && !current ? (
          <InfoCard text="Für diese Fotoquelle sind keine weiteren passenden Fotos da. Wähl eine andere Quelle für neue Wörter." />
        ) : null}

        {current ? (
          <>
            <View style={styles.photoFrame}>
              <Image source={{ uri: current.photo.photoUri }} style={styles.photo} contentFit="cover" transition={150} />
              <View style={styles.chipArea}>
                {current.entries.map((entry) => {
                  const isSelected = selected?.wordEn === entry.wordEn;
                  const isSaved = entry.vocabularyId !== null;
                  return (
                    <Pressable
                      key={entry.wordEn}
                      onPress={() => handleSelect(entry)}
                      style={[styles.chip, isSelected && styles.chipSelected]}
                      accessibilityRole="button"
                      accessibilityLabel={`${entry.word}${isSaved ? ', im Wortbuch' : ''}`}
                    >
                      {isSaved ? (
                        <Ionicons name="checkmark-circle" size={16} color={isSelected ? colors.textOnPrimary : colors.success} />
                      ) : null}
                      <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{entry.word}</Text>
                    </Pressable>
                  );
                })}
              </View>
              {isLoading ? (
                <View style={styles.photoLoading}>
                  <ActivityIndicator color={colors.textOnPrimary} />
                </View>
              ) : null}
            </View>

            {selected ? (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardWordColumn}>
                    <Text style={languageStyles.bigWord}>{selected.word}</Text>
                    {selected.transliteration ? (
                      <Text style={languageStyles.transliteration}>{selected.transliteration}</Text>
                    ) : null}
                  </View>
                  <SpeakButton onPress={() => speak(selected.word, language)} />
                  <SpeakButton slow onPress={() => speak(selected.word, language, true)} />
                </View>
                {selected.meaningDe ? <Text style={languageStyles.meaning}>🇩🇪 {selected.meaningDe}</Text> : null}

                {selectedExample?.sentence ? (
                  <Pressable
                    style={styles.example}
                    onPress={() => speak(selectedExample.sentence!.example, language)}
                    accessibilityRole="button"
                    accessibilityLabel={`Beispielsatz vorlesen: ${selectedExample.sentence.example}`}
                  >
                    <Text style={styles.exampleText}>„{selectedExample.sentence.example}"</Text>
                    {selectedExample.sentence.transliteration ? (
                      <Text style={languageStyles.transliteration}>{selectedExample.sentence.transliteration}</Text>
                    ) : null}
                    {selectedExample.sentence.exampleDe ? (
                      <Text style={styles.exampleDe}>{selectedExample.sentence.exampleDe}</Text>
                    ) : null}
                  </Pressable>
                ) : null}
                {selectedExample?.error ? <Text style={styles.errorText}>{selectedExample.error}</Text> : null}

                <View style={styles.cardActions}>
                  <PrimaryButton
                    title={selected.vocabularyId !== null ? 'Im Wortbuch' : 'Merken'}
                    icon={selected.vocabularyId !== null ? 'checkmark' : 'add'}
                    disabled={selected.vocabularyId !== null}
                    onPress={() => saveEntry(selected).catch((saveError) => console.error(saveError))}
                    style={styles.flexButton}
                  />
                  {modelAvailable && !selectedExample?.sentence ? (
                    <PrimaryButton
                      title="Beispielsatz"
                      icon="sparkles-outline"
                      variant="secondary"
                      loading={selectedExample?.loading}
                      onPress={() => handleExample(selected)}
                      style={styles.flexButton}
                    />
                  ) : null}
                </View>
              </View>
            ) : (
              <Text style={styles.tapHint}>Tippe auf ein Wort im Foto, um es zu hören.</Text>
            )}

            <View style={styles.footer}>
              <PrimaryButton
                title={allSaved ? 'Alle gemerkt' : 'Alle merken'}
                icon="layers-outline"
                variant="secondary"
                disabled={allSaved}
                loading={isSavingAll}
                onPress={handleSaveAll}
                style={styles.flexButton}
              />
              <PrimaryButton
                title="Nächstes Foto"
                icon="arrow-forward"
                loading={isLoading}
                onPress={loadNext}
                style={styles.flexButton}
              />
            </View>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    padding: spacing.xl,
    gap: spacing.lg,
  },
  counter: {
    ...typography.button,
    color: colors.success,
  },
  placeholder: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxl,
  },
  placeholderText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  photoFrame: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  chipArea: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  chipSelected: {
    backgroundColor: colors.primary,
  },
  chipText: {
    ...typography.button,
    fontSize: 16,
    color: colors.textPrimary,
  },
  chipTextSelected: {
    color: colors.textOnPrimary,
  },
  photoLoading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardWordColumn: {
    flex: 1,
  },
  example: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  exampleText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  exampleDe: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
  },
  cardActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flexButton: {
    flex: 1,
  },
  tapHint: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
  },
});
