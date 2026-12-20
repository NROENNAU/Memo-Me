// Vokabel-Lernspiel: zeigt nacheinander Fotos aus der gewählten Quelle, auf
// denen die on-device Bildklassifikation (siehe vocabService) Alltagsdinge
// erkannt hat - für jedes gibt es einen antippbaren Marker, der Wort +
// Übersetzung(en) + Beispielsätze zeigt (siehe VocabCard). Nach der
// gewünschten Anzahl Fotos folgt ein Multiple-Choice-Quiz zu genau den
// Vokabeln, die tatsächlich angetippt ("gelernt") wurden.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image as RNImage,
  LayoutAnimation,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import { AnswerOptions } from '../components/AnswerOptions';
import { ScoreRing } from '../components/ScoreRing';
import { VocabCard } from '../components/VocabCard';
import { CandidatePhoto, listCandidatePhotos, resolvePhotoDetails } from '../services/mediaLibraryService';
import { classifyPhoto, isJunkLabels, isLikelyScreenshot } from '../services/junkPhotoFilter';
import { detectVocabInPhoto, placeVocabMarkers } from '../services/vocabService';
import { VOCAB_ENTRIES } from '../services/vocabDictionary';
import { shuffle } from '../services/quizService';
import { upsertPhoto } from '../db/photoRepository';
import { RootStackParamList } from '../types/navigation';
import { languageLabel, LanguageCode, PlacedVocabItem, VocabEntry } from '../types/vocab';
import { colors, radius, spacing, typography, MIN_TOUCH_TARGET } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'VocabGame'>;

type Phase = 'loading' | 'photo' | 'quiz' | 'result';

interface PhotoState {
  uri: string;
  items: PlacedVocabItem[];
  // Damit die normalisierten (0-1) Positionen der erkannten Objekte exakt
  // auf das sichtbare Foto passen, muss der Anzeige-Container genau das
  // Seitenverhältnis des Originalfotos haben (siehe getPhotoAspectRatio) -
  // sonst würde contentFit="cover" Teile des Fotos abschneiden, auf die
  // sich die Positionen eigentlich noch beziehen.
  aspectRatio: number;
}

// Vermeidet ein unhandlich hohes/breites Spielfeld bei sehr extremen
// Seitenverhältnissen (Panoramafotos o. Ä.) - in der Praxis bei normalen
// Kamerafotos (4:3, 3:4, 16:9, 9:16, 1:1) ohne jede Auswirkung.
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

// Größtes Rechteck im gegebenen Seitenverhältnis, das in den freien Platz passt.
function fitPhoto(aspectRatio: number, maxWidth: number, maxHeight: number) {
  const width = Math.min(maxWidth, maxHeight * aspectRatio);
  return { width, height: width / aspectRatio };
}

interface QuizQuestion {
  entry: VocabEntry;
  targetLanguage: LanguageCode;
  options: string[];
  correctOption: string;
}

// Mehr Kandidaten als gewünschte Foto-Anzahl holen, da unterwegs
// Screenshots/Belege (siehe isJunkLabels) sowie Fotos ohne erkannte Vokabel
// übersprungen werden.
const CANDIDATE_OVERSAMPLE_FACTOR = 4;
// Begrenzung, damit das Abschluss-Quiz auch bei vielen angetippten Vokabeln
// und mehreren Ziel-Sprachen kurzweilig bleibt statt endlos zu werden.
const MAX_QUIZ_QUESTIONS = 12;
const ANSWER_REVEAL_DELAY_MS = 1100;

export function VocabGameScreen({ route, navigation }: Props) {
  const { source, homeLanguage, targetLanguages, photoCount } = route.params;

  const [phase, setPhase] = useState<Phase>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [currentPhoto, setCurrentPhoto] = useState<PhotoState | null>(null);
  const [shownCount, setShownCount] = useState(0);
  const [selectedItemIndex, setSelectedItemIndex] = useState<number | null>(null);
  const [gameKey, setGameKey] = useState(0);

  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });
  const [learnedCount, setLearnedCount] = useState(0);

  const isMountedRef = useRef(true);
  const candidatesRef = useRef<CandidatePhoto[]>([]);
  const candidateIndexRef = useRef(0);
  const shownCountRef = useRef(0);
  const encounteredRef = useRef<Map<string, VocabEntry>>(new Map());
  const shownThisRoundRef = useRef<Set<string>>(new Set());
  // Freier Platz für das Foto zwischen Kopfzeile und Karte/Weiter-Button -
  // das Foto wird so eingepasst, dass nie gescrollt werden muss.
  const [photoStageSize, setPhotoStageSize] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  function handlePhotoStageLayout(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout;
    setPhotoStageSize({ width, height });
  }

  function selectItem(index: number | null) {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSelectedItemIndex(index);
  }

  function startQuiz() {
    const encountered = Array.from(encounteredRef.current.values());
    setLearnedCount(encountered.length);

    if (encountered.length === 0) {
      setQuizQuestions([]);
      setPhase('result');
      return;
    }

    const pairs: { entry: VocabEntry; targetLanguage: LanguageCode }[] = [];
    for (const entry of encountered) {
      for (const language of targetLanguages) {
        pairs.push({ entry, targetLanguage: language });
      }
    }

    const questions: QuizQuestion[] = shuffle(pairs)
      .slice(0, MAX_QUIZ_QUESTIONS)
      .map(({ entry, targetLanguage }) => {
        const correctOption = entry.translations[targetLanguage].word;
        // Verschiedene Einträge können dasselbe Wort tragen - als Ablenker
        // darf weder die richtige Antwort noch ein Wort doppelt auftauchen.
        const distractorPool = Array.from(
          new Set(VOCAB_ENTRIES.map((candidate) => candidate.translations[targetLanguage].word))
        ).filter((word) => word !== correctOption);
        const options = shuffle([correctOption, ...shuffle(distractorPool).slice(0, 3)]);
        return { entry, targetLanguage, options, correctOption };
      });

    setQuizQuestions(questions);
    setQuizIndex(0);
    setSelectedAnswer(null);
    setQuizScore({ correct: 0, total: 0 });
    setPhase('quiz');
  }

  const advanceToNextPhoto = useCallback(async () => {
    while (shownCountRef.current < photoCount && candidateIndexRef.current < candidatesRef.current.length) {
      const candidate = candidatesRef.current[candidateIndexRef.current];
      candidateIndexRef.current += 1;
      if (isLikelyScreenshot(candidate)) continue;

      try {
        const details = await resolvePhotoDetails(candidate);
        const fotoId = await upsertPhoto(details);
        const labels = await classifyPhoto(fotoId, details.uri);
        if (isJunkLabels(labels)) continue;

        const [detectedItems, aspectRatio] = await Promise.all([
          detectVocabInPhoto(details.uri, shownThisRoundRef.current),
          getPhotoAspectRatio(details.uri),
        ]);
        // Ein Foto ohne erkannte Vokabel bringt in dieser Runde nichts - statt
        // es leer anzuzeigen, wird einfach das nächste Kandidatenfoto versucht.
        if (detectedItems.length === 0) continue;
        const items = placeVocabMarkers(detectedItems, aspectRatio);
        for (const item of items) shownThisRoundRef.current.add(item.entry.key);

        shownCountRef.current += 1;
        if (!isMountedRef.current) return;
        setShownCount(shownCountRef.current);
        setCurrentPhoto({ uri: details.uri, items, aspectRatio });
        setSelectedItemIndex(null);
        setPhase('photo');
        return;
      } catch (error) {
        console.error('Foto für Vokabel-Runde konnte nicht verarbeitet werden, überspringe:', error);
      }
    }

    if (!isMountedRef.current) return;
    if (shownCountRef.current === 0) {
      setErrorMessage('In dieser Fotoquelle konnte kein nutzbares Foto gefunden werden.');
      return;
    }
    startQuiz();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photoCount]);

  useEffect(() => {
    let isCancelled = false;
    setPhase('loading');
    setErrorMessage(null);
    setCurrentPhoto(null);
    setShownCount(0);
    setLearnedCount(0);
    shownCountRef.current = 0;
    candidateIndexRef.current = 0;
    encounteredRef.current = new Map();
    shownThisRoundRef.current = new Set();

    listCandidatePhotos(source, photoCount * CANDIDATE_OVERSAMPLE_FACTOR)
      .then((candidates) => {
        if (isCancelled) return;
        candidatesRef.current = candidates;
        if (candidates.length === 0) {
          setErrorMessage('In dieser Fotoquelle wurden keine Fotos gefunden.');
          return;
        }
        advanceToNextPhoto();
      })
      .catch((error) => {
        console.error('Vokabel-Runde konnte nicht geladen werden:', error);
        if (!isCancelled) setErrorMessage('Deine Fotos konnten nicht geladen werden.');
      });

    return () => {
      isCancelled = true;
    };
  }, [source, photoCount, gameKey, advanceToNextPhoto]);

  function handleSelectMarker(index: number) {
    selectItem(index);
    const item = currentPhoto?.items[index];
    if (item) {
      encounteredRef.current.set(item.entry.key, item.entry);
    }
  }

  function handleSelectQuizAnswer(option: string) {
    if (selectedAnswer !== null) return;
    const question = quizQuestions[quizIndex];
    const isCorrect = option === question.correctOption;
    setSelectedAnswer(option);
    setQuizScore((previous) => ({
      correct: previous.correct + (isCorrect ? 1 : 0),
      total: previous.total + 1,
    }));

    setTimeout(() => {
      if (!isMountedRef.current) return;
      setQuizIndex((previousIndex) => {
        const nextIndex = previousIndex + 1;
        if (nextIndex < quizQuestions.length) {
          setSelectedAnswer(null);
          return nextIndex;
        }
        setPhase('result');
        return previousIndex;
      });
    }, ANSWER_REVEAL_DELAY_MS);
  }

  function handleRestart() {
    setGameKey((key) => key + 1);
  }

  function handleExit() {
    navigation.replace('PhotoSource');
  }

  function handleChangeGame() {
    navigation.replace('GameSelection', { source });
  }

  const currentQuestion = quizQuestions[quizIndex] ?? null;
  const isPhotoPhase = phase === 'photo' && currentPhoto !== null && !errorMessage;

  let progressLabel: string | null = null;
  if (isPhotoPhase) progressLabel = `Foto ${shownCount} von ${photoCount}`;
  else if (phase === 'quiz' && currentQuestion) progressLabel = `Frage ${quizIndex + 1} von ${quizQuestions.length}`;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.topBar}>
        <Pressable
          style={styles.exitButton}
          onPress={handleExit}
          accessibilityRole="button"
          accessibilityLabel="Spiel beenden"
          hitSlop={{ top: spacing.md, bottom: spacing.md, left: spacing.md, right: spacing.md }}
        >
          <Ionicons name="close" size={20} color={colors.textPrimary} />
          <Text style={styles.exitButtonText}>Beenden</Text>
        </Pressable>
        {progressLabel && <Text style={styles.progressText}>{progressLabel}</Text>}
      </View>

      {isPhotoPhase && currentPhoto && (
        <>
          <View style={styles.photoStage} onLayout={handlePhotoStageLayout}>
            {photoStageSize && (
              <View
                style={[
                  styles.photoArea,
                  fitPhoto(currentPhoto.aspectRatio, photoStageSize.width, photoStageSize.height),
                ]}
              >
                <ExpoImage source={{ uri: currentPhoto.uri }} style={styles.photo} contentFit="contain" />
                {currentPhoto.items.map((item, index) => {
                  if (!item.marker) return null;
                  const isSelected = index === selectedItemIndex;
                  return (
                    <Pressable
                      key={item.entry.key}
                      style={[
                        styles.vocabMarker,
                        isSelected && styles.vocabMarkerSelected,
                        { left: `${item.marker.x * 100}%`, top: `${item.marker.y * 100}%` },
                      ]}
                      onPress={() => handleSelectMarker(index)}
                      accessibilityRole="button"
                      accessibilityLabel={`Vokabel entdecken: ${item.entry.translations[homeLanguage].word}`}
                      hitSlop={spacing.sm}
                    >
                      <Ionicons
                        name="language-outline"
                        size={17}
                        color={isSelected ? colors.primary : '#FFFFFF'}
                      />
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          {currentPhoto.items.some((item) => !item.marker) && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.sceneChipScroll}
              contentContainerStyle={styles.sceneChipRow}
            >
              {currentPhoto.items.map((item, index) => {
                if (item.marker) return null;
                const isSelected = index === selectedItemIndex;
                return (
                  <Pressable
                    key={item.entry.key}
                    style={[styles.sceneChip, isSelected && styles.sceneChipSelected]}
                    onPress={() => handleSelectMarker(index)}
                    accessibilityRole="button"
                    accessibilityLabel={`Vokabel entdecken: ${item.entry.translations[homeLanguage].word}`}
                  >
                    <Ionicons name="language-outline" size={14} color={colors.primary} />
                    <Text style={styles.sceneChipText}>{item.entry.translations[homeLanguage].word}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}

          {selectedItemIndex !== null && currentPhoto.items[selectedItemIndex] && (
            <View style={styles.cardPanel}>
              <Pressable
                style={styles.cardClose}
                onPress={() => selectItem(null)}
                accessibilityRole="button"
                accessibilityLabel="Schließen"
                hitSlop={spacing.sm}
              >
                <Ionicons name="close" size={18} color={colors.textSecondary} />
              </Pressable>
              <VocabCard
                key={currentPhoto.items[selectedItemIndex].entry.key}
                entry={currentPhoto.items[selectedItemIndex].entry}
                homeLanguage={homeLanguage}
                targetLanguages={targetLanguages}
              />
            </View>
          )}

          <View style={styles.footer}>
            <Pressable
              style={styles.nextButton}
              onPress={() => advanceToNextPhoto()}
              accessibilityRole="button"
              accessibilityLabel="Nächstes Foto"
            >
              <Text style={styles.nextButtonText}>Weiter</Text>
            </Pressable>
          </View>
        </>
      )}

      {!isPhotoPhase && (
        <View style={styles.content}>
          {phase === 'loading' && (
            <>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.statusText}>Deine Vokabel-Runde wird vorbereitet …</Text>
            </>
          )}

          {errorMessage && (
            <>
              <Text style={styles.statusText}>{errorMessage}</Text>
              <Pressable
                style={styles.secondaryButton}
                onPress={handleExit}
                accessibilityRole="button"
                accessibilityLabel="Zurück zur Fotoquellen-Auswahl"
              >
                <Text style={styles.secondaryButtonText}>Zurück</Text>
              </Pressable>
            </>
          )}

          {phase === 'quiz' && currentQuestion && (
            <View style={styles.quizPhase}>
              <Text style={styles.quizPrompt}>
                Wie heißt „{currentQuestion.entry.translations[homeLanguage].word}“ auf{' '}
                {languageLabel(currentQuestion.targetLanguage)}?
              </Text>
              <AnswerOptions
                options={currentQuestion.options}
                selectedOption={selectedAnswer}
                correctOption={currentQuestion.correctOption}
                isRevealed={selectedAnswer !== null}
                onSelect={handleSelectQuizAnswer}
              />
            </View>
          )}

          {phase === 'result' && (
            <View style={styles.resultBox}>
              <Text style={styles.heading}>Runde geschafft!</Text>
              {quizQuestions.length > 0 ? (
                <ScoreRing correct={quizScore.correct} total={quizScore.total} />
              ) : (
                <Text style={styles.statusText}>
                  Du hast noch keine Vokabel angetippt - probier's beim nächsten Mal!
                </Text>
              )}
              <Text style={styles.statusText}>{learnedCount} Vokabeln entdeckt</Text>
              <Pressable
                style={styles.restartButton}
                onPress={handleRestart}
                accessibilityRole="button"
                accessibilityLabel="Nochmal spielen"
              >
                <Text style={styles.restartButtonText}>Nochmal spielen</Text>
              </Pressable>
              <Pressable
                style={styles.secondaryButton}
                onPress={handleChangeGame}
                accessibilityRole="button"
                accessibilityLabel="Anderes Spiel starten"
              >
                <Text style={styles.secondaryButtonText}>Anderes Spiel starten</Text>
              </Pressable>
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.lg,
  },
  statusText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  heading: {
    ...typography.heading,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  photoStage: {
    flex: 1,
    marginHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  progressText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  photoArea: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  // Nur Umriss + Zeichen, damit das Foto darunter sichtbar bleibt. Der
  // Schatten und der Hauch von Abdunklung halten den weißen Ring auch auf
  // hellem Untergrund (Sand, Himmel, Schnee) erkennbar.
  vocabMarker: {
    position: 'absolute',
    width: 34,
    height: 34,
    marginLeft: -17,
    marginTop: -17,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.12)',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.45,
    shadowRadius: 3,
  },
  vocabMarkerSelected: {
    backgroundColor: '#FFFFFF',
    borderColor: colors.primary,
  },
  sceneChipScroll: {
    flexGrow: 0,
    marginTop: spacing.sm,
  },
  sceneChipRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  sceneChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.md,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sceneChipSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  sceneChipText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  cardPanel: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md,
    paddingRight: spacing.xl,
  },
  cardClose: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButton: {
    width: '100%',
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  nextButtonText: {
    ...typography.button,
    color: colors.textOnPrimary,
  },
  quizPhase: {
    width: '100%',
    gap: spacing.lg,
    alignItems: 'center',
  },
  quizPrompt: {
    ...typography.heading,
    fontSize: 20,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  resultBox: {
    alignItems: 'center',
    gap: spacing.md,
  },
  restartButton: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: 200,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
  },
  restartButtonText: {
    ...typography.button,
    color: colors.textOnPrimary,
  },
  secondaryButton: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: 200,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.xl,
  },
  secondaryButtonText: {
    ...typography.button,
    color: colors.textPrimary,
  },
  exitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.lg,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  exitButtonText: {
    ...typography.button,
    fontSize: 14,
    color: colors.textPrimary,
  },
});
