// Vokabel-Übung im Karteikasten-Prinzip: vier Fragearten mit eigenen Fotos
// (Foto -> Wort, Hören -> Foto, Wort -> Bedeutung, Lückensatz). Jede Antwort
// verschiebt das Wort im Karteikasten und zählt für die Lernserie.
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../types/navigation';
import { colors, radius, spacing, typography, MIN_TOUCH_TARGET } from '../theme';
import { InfoCard, languageStyles, PrimaryButton, ScreenHeader, SpeakButton } from '../components/language/LanguageUI';
import { ScoreRing } from '../components/ScoreRing';
import { LEARNING_LANGUAGES } from '../services/languageConfig';
import { speak } from '../services/languageService';
import { buildQuizSession, GAP, VocabQuestion } from '../services/vocabQuizService';
import { getLearningStreak, recordVocabularyAnswer } from '../db/vocabularyRepository';

type Props = NativeStackScreenProps<RootStackParamList, 'VocabQuiz'>;

const PROMPTS: Record<VocabQuestion['type'], string> = {
  FOTO_WORT: 'Was ist auf deinem Foto?',
  HOEREN: 'Hör zu - welches Foto passt?',
  BEDEUTUNG: 'Was bedeutet das Wort?',
  LUECKE: 'Welches Wort fehlt?',
};

export function VocabQuizScreen({ route, navigation }: Props) {
  const { language } = route.params;
  const config = LEARNING_LANGUAGES[language];
  const [extraRound, setExtraRound] = useState(route.params.extraRound ?? false);
  const [questions, setQuestions] = useState<VocabQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answeredId, setAnsweredId] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState<number | null>(null);
  const [loadError, setLoadError] = useState(false);
  // Zählt hoch, um eine neue Runde (neu gemischt) zu starten.
  const [roundKey, setRoundKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setQuestions(null);
    setIndex(0);
    setAnsweredId(null);
    setCorrectCount(0);
    setStreak(null);
    buildQuizSession(language, extraRound)
      .then((session) => {
        if (!cancelled) setQuestions(session);
      })
      .catch((error) => {
        console.error('Übung konnte nicht erstellt werden:', error);
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [language, extraRound, roundKey]);

  const question = questions && index < questions.length ? questions[index] : null;
  const isFinished = questions !== null && questions.length > 0 && index >= questions.length;

  // Bei der Hörfrage das Wort automatisch vorlesen.
  useEffect(() => {
    if (question?.type === 'HOEREN') speak(question.vocabulary.word, language);
  }, [question, language]);

  useEffect(() => {
    if (isFinished) {
      getLearningStreak()
        .then((result) => setStreak(result.days))
        .catch(() => setStreak(null));
    }
  }, [isFinished]);

  async function handleAnswer(vocabularyId: number) {
    if (!question || answeredId !== null) return;
    setAnsweredId(vocabularyId);
    const correct = vocabularyId === question.vocabulary.id;
    if (correct) setCorrectCount((count) => count + 1);
    speak(question.vocabulary.word, language);
    try {
      await recordVocabularyAnswer(question.vocabulary, correct, question.type);
    } catch (error) {
      console.error('Antwort konnte nicht gespeichert werden:', error);
    }
  }

  function startExtraRound() {
    setExtraRound(true);
    setRoundKey((value) => value + 1);
  }

  function handleNext() {
    setAnsweredId(null);
    setIndex((value) => value + 1);
  }

  function optionState(vocabularyId: number): 'neutral' | 'correct' | 'wrong' | 'dimmed' {
    if (answeredId === null || !question) return 'neutral';
    if (vocabularyId === question.vocabulary.id) return 'correct';
    if (vocabularyId === answeredId) return 'wrong';
    return 'dimmed';
  }

  if (loadError) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <ScreenHeader title="Wiederholen" onBack={() => navigation.goBack()} />
          <InfoCard tone="warning" text="Die Übung konnte nicht erstellt werden." />
        </View>
      </SafeAreaView>
    );
  }

  if (questions === null) {
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <ActivityIndicator color={colors.primary} />
      </SafeAreaView>
    );
  }

  if (questions.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <ScreenHeader title="Wiederholen" onBack={() => navigation.goBack()} />
          <InfoCard text="Gerade ist nichts fällig. Super! Lust auf eine Extra-Runde?" />
          <PrimaryButton title="Extra-Runde" icon="flash-outline" onPress={startExtraRound} />
        </View>
      </SafeAreaView>
    );
  }

  if (isFinished) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={[styles.content, styles.centeredContent]}>
          <Text style={styles.finishTitle}>Runde geschafft!</Text>
          <ScoreRing correct={correctCount} total={questions.length} />
          <Text style={styles.finishText}>
            {correctCount} von {questions.length} richtig
          </Text>
          {streak !== null && streak > 0 ? (
            <Text style={styles.finishText}>🔥 {streak} {streak === 1 ? 'Tag' : 'Tage'} in Folge</Text>
          ) : null}
          <PrimaryButton
            title="Extra-Runde"
            icon="flash-outline"
            variant="secondary"
            onPress={startExtraRound}
            style={styles.fullWidth}
          />
          <PrimaryButton title="Fertig" onPress={() => navigation.goBack()} style={styles.fullWidth} />
        </View>
      </SafeAreaView>
    );
  }

  if (!question) return null;
  const vocab = question.vocabulary;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader
          title={`${config.flag} ${index + 1} / ${questions.length}`}
          onBack={() => navigation.goBack()}
        />
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${(index / questions.length) * 100}%` }]} />
        </View>

        <Text style={styles.prompt}>{PROMPTS[question.type]}</Text>

        {question.type === 'FOTO_WORT' && vocab.photoUri ? (
          <Image source={{ uri: vocab.photoUri }} style={styles.questionPhoto} contentFit="cover" />
        ) : null}

        {question.type === 'HOEREN' ? (
          <View style={styles.listenRow}>
            <SpeakButton size={32} onPress={() => speak(vocab.word, language)} label="Wort nochmal hören" />
            <SpeakButton size={28} slow onPress={() => speak(vocab.word, language, true)} label="Wort langsam hören" />
          </View>
        ) : null}

        {question.type === 'BEDEUTUNG' ? (
          <View style={styles.wordBox}>
            <View style={styles.wordColumn}>
              <Text style={languageStyles.bigWord}>{vocab.word}</Text>
              {vocab.transliteration ? <Text style={languageStyles.transliteration}>{vocab.transliteration}</Text> : null}
            </View>
            <SpeakButton onPress={() => speak(vocab.word, language)} />
          </View>
        ) : null}

        {question.type === 'LUECKE' && question.sentence ? (
          <View style={styles.sentenceBox}>
            <Text style={styles.sentence}>{answeredId !== null ? question.sentence.replace(GAP, vocab.word) : question.sentence}</Text>
            {vocab.exampleDe ? <Text style={styles.sentenceDe}>{vocab.exampleDe}</Text> : null}
          </View>
        ) : null}

        {question.type === 'HOEREN' ? (
          <View style={styles.photoGrid}>
            {question.options.map((option) => {
              const state = optionState(option.vocabularyId);
              return (
                <Pressable
                  key={option.vocabularyId}
                  style={[styles.photoOption, state === 'correct' && styles.correctBorder, state === 'wrong' && styles.wrongBorder, state === 'dimmed' && styles.dimmed]}
                  onPress={() => handleAnswer(option.vocabularyId)}
                  accessibilityRole="button"
                  accessibilityLabel={answeredId !== null ? option.label : 'Foto-Antwort'}
                >
                  {option.photoUri ? <Image source={{ uri: option.photoUri }} style={styles.photoOptionImage} contentFit="cover" /> : null}
                  {answeredId !== null ? (
                    <View style={styles.photoOptionLabel}>
                      <Text style={styles.photoOptionText}>{option.label}</Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={styles.options}>
            {question.options.map((option) => {
              const state = optionState(option.vocabularyId);
              return (
                <Pressable
                  key={option.vocabularyId}
                  style={[styles.option, state === 'correct' && styles.optionCorrect, state === 'wrong' && styles.optionWrong, state === 'dimmed' && styles.dimmed]}
                  onPress={() => handleAnswer(option.vocabularyId)}
                  accessibilityRole="button"
                  accessibilityLabel={option.label}
                >
                  <Text style={styles.optionText}>{option.label}</Text>
                  {state === 'correct' ? <Ionicons name="checkmark-circle" size={22} color={colors.success} /> : null}
                  {state === 'wrong' ? <Ionicons name="close-circle" size={22} color={colors.danger} /> : null}
                </Pressable>
              );
            })}
          </View>
        )}

        {answeredId !== null ? (
          <View style={styles.feedback}>
            <Text style={[styles.feedbackTitle, { color: answeredId === vocab.id ? colors.success : colors.danger }]}>
              {answeredId === vocab.id ? 'Richtig!' : 'Fast!'}
            </Text>
            <Text style={styles.feedbackText}>
              {vocab.word}
              {vocab.transliteration ? ` (${vocab.transliteration})` : ''}
              {vocab.meaningDe ? ` = ${vocab.meaningDe}` : ''}
            </Text>
            <PrimaryButton title={index + 1 < questions.length ? 'Weiter' : 'Auswertung'} icon="arrow-forward" onPress={handleNext} />
          </View>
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
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: spacing.xl,
    gap: spacing.lg,
  },
  centeredContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  prompt: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  questionPhoto: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
  },
  listenRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  wordBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
  },
  wordColumn: {
    flex: 1,
  },
  sentenceBox: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
  },
  sentence: {
    ...typography.heading,
    fontSize: 20,
    color: colors.textPrimary,
  },
  sentenceDe: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  options: {
    gap: spacing.md,
  },
  option: {
    minHeight: MIN_TOUCH_TARGET + 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionCorrect: {
    borderColor: colors.success,
    borderWidth: 2,
  },
  optionWrong: {
    borderColor: colors.danger,
    borderWidth: 2,
  },
  optionText: {
    ...typography.button,
    color: colors.textPrimary,
    flex: 1,
  },
  dimmed: {
    opacity: 0.4,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  photoOption: {
    width: '47%',
    aspectRatio: 1,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.background,
  },
  correctBorder: {
    borderColor: colors.success,
    borderWidth: 4,
  },
  wrongBorder: {
    borderColor: colors.danger,
    borderWidth: 4,
  },
  photoOptionImage: {
    width: '100%',
    height: '100%',
  },
  photoOptionLabel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: spacing.xs,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  photoOptionText: {
    ...typography.caption,
    color: colors.textOnPrimary,
    textAlign: 'center',
  },
  feedback: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
  },
  feedbackTitle: {
    ...typography.heading,
  },
  feedbackText: {
    ...typography.body,
    color: colors.textPrimary,
  },
  finishTitle: {
    ...typography.title,
    color: colors.textPrimary,
  },
  finishText: {
    ...typography.body,
    color: colors.textPrimary,
  },
});
