// Kinder-Modus, Spielen: 5 Fragen nur mit Hören und Fotos.
// - Hören -> Foto: Wort hören, auf eines von 3 Fotos tippen
// - Foto -> Hören: eigenes Foto sehen, zwei Wörter hören, die richtige Farbe tippen
// Kein Text, kein rotes X; am Ende gibt es einen Sticker.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import { RootStackParamList } from '../../types/navigation';
import { radius, spacing } from '../../theme';
import { BigEmojiButton, KidTopBar, kidColors, RoundIconButton, useBounce, usePulse } from '../../components/kid/KidUI';
import {
  buildKidRound,
  gentleFeedback,
  KID_ROUND_SIZE,
  KidQuestion,
  randomPraise,
  sayGerman,
  sayGermanThenWord,
  sayWordsInSequence,
  stopSpeaking,
  successFeedback,
  tapFeedback,
} from '../../services/kidLanguageService';
import { REWARD_STICKERS } from '../../services/kidEmoji';
import { recordVocabularyAnswer } from '../../db/vocabularyRepository';
import { addSticker } from '../../db/kidRepository';

type Props = NativeStackScreenProps<RootStackParamList, 'KidQuiz'>;

const SOUND_COLORS = [kidColors.sky, kidColors.orange];
const NEXT_DELAY_CORRECT_MS = 1800;
const NEXT_DELAY_WRONG_MS = 3000;

export function KidQuizScreen({ route, navigation }: Props) {
  const { language, source } = route.params;
  const [questions, setQuestions] = useState<KidQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answeredId, setAnsweredId] = useState<number | null>(null);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [sticker, setSticker] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    setQuestions(null);
    setIndex(0);
    setAnsweredId(null);
    setSticker(null);
    buildKidRound(language)
      .then((built) => {
        if (cancelled) return;
        setQuestions(built);
        if (built.length === 0) sayGerman('Schau dir erst ein paar Bilder an!');
      })
      .catch((error) => {
        console.error('Kinder-Runde fehlgeschlagen:', error);
        if (!cancelled) setQuestions([]);
      });
    return () => {
      cancelled = true;
    };
  }, [language, round]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      stopSpeaking();
    },
    []
  );

  const question = questions && index < questions.length ? questions[index] : null;

  const askQuestion = useCallback(() => {
    if (!question) return;
    if (question.type === 'HOEREN_FOTO') {
      sayGermanThenWord('Wo ist', question.target.word, language);
    } else {
      sayWordsInSequence(
        question.options.map((option) => option.word),
        language,
        setSpeakingIndex,
        'Was ist das? Hör gut zu!'
      );
    }
  }, [question, language]);

  // Neue Frage: automatisch vorlesen.
  useEffect(() => {
    if (question && answeredId === null) askQuestion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question]);

  async function finishRound() {
    const reward = REWARD_STICKERS[Math.floor(Math.random() * REWARD_STICKERS.length)];
    setSticker(reward);
    successFeedback();
    sayGerman('Super gemacht! Du bekommst einen Sticker!');
    try {
      await addSticker(reward);
    } catch (error) {
      console.error('Sticker konnte nicht gespeichert werden:', error);
    }
  }

  async function handleAnswer(optionId: number) {
    if (!question || answeredId !== null) return;
    setAnsweredId(optionId);
    setSpeakingIndex(null);
    const correct = optionId === question.target.id;
    if (correct) {
      successFeedback();
      sayGermanThenWord(randomPraise(), question.target.word, language);
    } else {
      gentleFeedback();
      sayGermanThenWord('Schau mal, das ist', question.target.word, language);
    }
    recordVocabularyAnswer(question.target, correct, question.type === 'HOEREN_FOTO' ? 'HOEREN' : 'FOTO_WORT').catch((error) =>
      console.error('Antwort konnte nicht gespeichert werden:', error)
    );

    timer.current = setTimeout(
      () => {
        setAnsweredId(null);
        const next = index + 1;
        setIndex(next);
        if (questions && next >= questions.length) finishRound();
      },
      correct ? NEXT_DELAY_CORRECT_MS : NEXT_DELAY_WRONG_MS
    );
  }

  if (questions === null) {
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  if (questions.length === 0) {
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <Text style={styles.hugeEmoji}>👀</Text>
        <BigEmojiButton
          emoji="👀"
          color={kidColors.sky}
          label="Bilder entdecken"
          highlighted
          onPress={() => navigation.replace('KidDiscovery', { language, source })}
        />
      </SafeAreaView>
    );
  }

  if (sticker) {
    return (
      <SafeAreaView style={[styles.container, styles.centered, styles.finish]}>
        <StickerReveal sticker={sticker} />
        <View style={styles.finishButtons}>
          <BigEmojiButton emoji="🔄" color={kidColors.grass} size={110} label="Nochmal spielen" onPress={() => setRound((value) => value + 1)} />
          <BigEmojiButton emoji="🏠" color={kidColors.sun} size={110} label="Zurück zum Start" onPress={() => navigation.goBack()} />
        </View>
      </SafeAreaView>
    );
  }

  if (!question) return null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <KidTopBar
          left={<RoundIconButton icon="arrow-back" onPress={() => navigation.goBack()} label="Zurück" />}
          right={<RoundIconButton emoji="👂" color={kidColors.sun} onPress={askQuestion} label="Nochmal hören" />}
        />

        <View style={styles.progress} accessible accessibilityLabel={`Frage ${index + 1} von ${KID_ROUND_SIZE}`}>
          {questions.map((_, dot) => (
            <Text key={dot} style={[styles.progressStar, dot >= index && styles.progressStarOpen]}>
              ⭐
            </Text>
          ))}
        </View>

        {question.type === 'HOEREN_FOTO' ? (
          <View style={styles.photoGrid}>
            {question.options.map((option) => (
              <PhotoChoice
                key={option.id}
                uri={option.photoUri ?? ''}
                state={answerState(option.id, question.target.id, answeredId)}
                onPress={() => handleAnswer(option.id)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.soundLayout}>
            <Image source={{ uri: question.target.photoUri ?? '' }} style={styles.bigPhoto} contentFit="cover" />
            <View style={styles.soundButtons}>
              {question.options.map((option, optionIndex) => {
                const state = answerState(option.id, question.target.id, answeredId);
                return (
                  <BigEmojiButton
                    key={option.id}
                    emoji={state === 'correct' ? '✅' : '🔊'}
                    color={SOUND_COLORS[optionIndex % SOUND_COLORS.length]}
                    size={120}
                    label={`Wort ${optionIndex + 1}`}
                    highlighted={speakingIndex === optionIndex || state === 'correct'}
                    disabled={state === 'dimmed' || state === 'wrong'}
                    onPress={() => handleAnswer(option.id)}
                  />
                );
              })}
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

type ChoiceState = 'neutral' | 'correct' | 'wrong' | 'dimmed';

function answerState(optionId: number, targetId: number, answeredId: number | null): ChoiceState {
  if (answeredId === null) return 'neutral';
  if (optionId === targetId) return 'correct';
  if (optionId === answeredId) return 'wrong';
  return 'dimmed';
}

function PhotoChoice({ uri, state, onPress }: { uri: string; state: ChoiceState; onPress: () => void }) {
  const bounce = useBounce(state === 'correct');
  const pulse = usePulse(state === 'correct');
  return (
    <Animated.View
      style={[
        styles.photoChoiceWrap,
        { transform: [{ scale: Animated.multiply(bounce, pulse) }], opacity: state === 'dimmed' || state === 'wrong' ? 0.35 : 1 },
      ]}
    >
      <Pressable
        onPress={() => {
          tapFeedback();
          onPress();
        }}
        style={[styles.photoChoice, state === 'correct' && styles.photoChoiceCorrect]}
        accessibilityRole="button"
        accessibilityLabel="Foto"
      >
        <Image source={{ uri }} style={styles.photoChoiceImage} contentFit="cover" />
      </Pressable>
    </Animated.View>
  );
}

function StickerReveal({ sticker }: { sticker: string }) {
  const scale = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 6, bounciness: 18 }).start();
  }, [scale]);
  return (
    <Animated.View style={{ transform: [{ scale }] }} accessible accessibilityLabel="Neuer Sticker">
      <Text style={styles.stickerReveal}>{sticker}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: kidColors.background,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  hugeEmoji: {
    fontSize: 64,
  },
  progress: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  progressStar: {
    fontSize: 30,
  },
  progressStarOpen: {
    opacity: 0.2,
  },
  photoGrid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignContent: 'center',
    gap: spacing.lg,
  },
  photoChoiceWrap: {
    width: '46%',
    aspectRatio: 1,
  },
  photoChoice: {
    flex: 1,
    borderRadius: radius.lg * 1.5,
    overflow: 'hidden',
    borderWidth: 5,
    borderColor: kidColors.card,
  },
  photoChoiceCorrect: {
    borderColor: kidColors.grass,
    borderWidth: 8,
  },
  photoChoiceImage: {
    width: '100%',
    height: '100%',
  },
  soundLayout: {
    flex: 1,
    gap: spacing.xl,
    alignItems: 'center',
  },
  bigPhoto: {
    width: '100%',
    flex: 1,
    borderRadius: radius.lg * 1.5,
  },
  soundButtons: {
    flexDirection: 'row',
    gap: spacing.xl,
    paddingBottom: spacing.lg,
  },
  finish: {
    padding: spacing.xl,
  },
  stickerReveal: {
    fontSize: 160,
  },
  finishButtons: {
    flexDirection: 'row',
    gap: spacing.xl,
  },
});
