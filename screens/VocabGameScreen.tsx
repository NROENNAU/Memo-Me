// Vokabel-Lernspiel auf den eigenen Fotos. Pro Foto:
// 1) Entdecken: neue Wörter leuchten als Marker auf - antippen zeigt Wort,
//    Übersetzung und Sätze über genau dieses Foto ("Der Himmel ist blau.").
// 2) Aufgaben: "Finde …", "Hör zu und finde …", "Wie heißt das?",
//    "Stimmt das?" und "Ist das auf dem Foto?" - mit Punkten für Treffer,
//    Tempo und Serien, bei zwei Spielern abwechselnd.
// Am Rundenende kommen die neu gelernten Wörter noch einmal dran ("Weißt
// du's noch?"). Der Lernstand je Wort (siehe vocabProgress) entscheidet,
// welche Fotos und Aufgaben kommen: neue und fällige Wörter zuerst.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  LayoutAnimation,
  LayoutChangeEvent,
  Modal,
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
import { speak, VocabCard } from '../components/VocabCard';
import {
  buildChallenges,
  buildReview,
  PhotoPicker,
  RoundPhoto,
  truePhotoSentences,
  VocabTask,
  wordState,
} from '../services/vocabRound';
import {
  currentStreak,
  getDailyPhotoAssetId,
  levelForXp,
  loadProgressMap,
  loadStats,
  ProgressMap,
  recordAnswer,
  recordLearned,
  recordRoundPlayed,
  setDailyPhotoAssetId,
} from '../services/vocabProgress';
import { RootStackParamList } from '../types/navigation';
import { languageLabel, VocabEntry } from '../types/vocab';
import { colors, radius, spacing, typography, MIN_TOUCH_TARGET } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'VocabGame'>;

type Phase = 'loading' | 'learn' | 'challenge' | 'photoDone' | 'review' | 'result';

// Höchstens so viele neue Wörter pro Foto - mehr auf einmal merkt sich keiner.
const MAX_NEW_PER_PHOTO = 3;
const TASKS_PER_PHOTO_SOLO = 3;
const TASKS_PER_PHOTO_DUO = 4;
const TASKS_DAILY = 8;
const MAX_REVIEW_TASKS = 5;
const MAX_FIND_ATTEMPTS = 3;
const NEXT_TASK_DELAY_MS = 1100;
const REVEAL_DELAY_MS = 1900;

const LEARN_POINTS = 10;
const WRONG_PENALTY = 20;
const SPEED_WINDOW_MS = 8000;

function fitPhoto(aspectRatio: number, maxWidth: number, maxHeight: number) {
  const width = Math.min(maxWidth, maxHeight * aspectRatio);
  return { width, height: width / aspectRatio };
}

// Punkte für eine richtige Antwort: Grundwert (weniger nach Fehlversuchen),
// Tempo-Bonus beim ersten Versuch und Serien-Bonus.
function pointsFor(task: VocabTask, attempts: number, elapsedMs: number, streak: number): number {
  const base = task.kind === 'truefalse' || task.kind === 'spot' ? 60 : 100;
  const afterMistakes = base / Math.pow(2, attempts);
  const speed = attempts === 0 ? Math.round(Math.max(0, 1 - elapsedMs / SPEED_WINDOW_MS) * 50) : 0;
  const streakBonus = Math.min(50, streak * 10);
  return Math.round(afterMistakes + speed + streakBonus);
}

interface Feedback {
  text: string;
  isPositive: boolean;
}

interface LearnedWord {
  photo: RoundPhoto;
  itemIndex: number;
}

interface RoundSummary {
  xpGained: number;
  levelBefore: number;
  level: { level: number; current: number; needed: number };
  streak: number;
  leveledUpWords: number;
}

// Pulsierender Ring um einen Marker, der gerade wichtig ist (neues Wort
// oder "Wie heißt das?").
function PulseRing() {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.45, duration: 700, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 700, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [scale]);
  return <Animated.View pointerEvents="none" style={[styles.pulseRing, { transform: [{ scale }] }]} />;
}

export function VocabGameScreen({ route, navigation }: Props) {
  const { source, homeLanguage, targetLanguages, players, goal, theme, isDaily = false } = route.params;
  const playerCount = players.length;
  const pointMultiplier = isDaily ? 2 : 1;

  const [phase, setPhase] = useState<Phase>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [photo, setPhoto] = useState<RoundPhoto | null>(null);
  const [photoNumber, setPhotoNumber] = useState(0);
  const [newItemIndices, setNewItemIndices] = useState<number[]>([]);
  const [discovered, setDiscovered] = useState<Set<number>>(new Set());
  const [selectedItemIndex, setSelectedItemIndex] = useState<number | null>(null);

  const [tasks, setTasks] = useState<VocabTask[]>([]);
  const [taskIndex, setTaskIndex] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [wrongMarkers, setWrongMarkers] = useState<Set<number>>(new Set());
  const [isAnswered, setIsAnswered] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [revealCorrect, setRevealCorrect] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const [scores, setScores] = useState<number[]>(() => players.map(() => 0));
  const [streaks, setStreaks] = useState<number[]>(() => players.map(() => 0));
  const [newWordsCount, setNewWordsCount] = useState(0);
  const [summary, setSummary] = useState<RoundSummary | null>(null);
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [photoStageSize, setPhotoStageSize] = useState<{ width: number; height: number } | null>(null);
  const [gameKey, setGameKey] = useState(0);

  const isMountedRef = useRef(true);
  const pickerRef = useRef<PhotoPicker | null>(null);
  const progressRef = useRef<ProgressMap>(new Map());
  const shownThisRoundRef = useRef<Set<string>>(new Set());
  const learnedRef = useRef<LearnedWord[]>([]);
  const photoCountRef = useRef(0);
  const newWordsRef = useRef(0);
  const firstPlayerRef = useRef(0);
  const taskStartRef = useRef(Date.now());
  const recordedWrongRef = useRef(false);
  const leveledUpRef = useRef(0);
  const learnXpRef = useRef(0);
  const scoresRef = useRef<number[]>(players.map(() => 0));
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function later(callback: () => void, delay: number) {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (isMountedRef.current) callback();
    }, delay);
  }

  function addPoints(player: number, delta: number) {
    const next = scoresRef.current.map((score, index) =>
      index === player ? Math.max(0, score + delta * pointMultiplier) : score
    );
    scoresRef.current = next;
    setScores(next);
  }

  function setStreak(player: number, value: number | ((previous: number) => number)) {
    setStreaks((previous) =>
      previous.map((streak, index) =>
        index === player ? (typeof value === 'function' ? value(streak) : value) : streak
      )
    );
  }

  const currentTask = phase === 'challenge' || phase === 'review' ? tasks[taskIndex] ?? null : null;
  const displayedPhoto = currentTask ? currentTask.photo : photo;

  function resetTaskState() {
    setAttempts(0);
    setWrongMarkers(new Set());
    setIsAnswered(false);
    setSelectedOption(null);
    setRevealCorrect(false);
    setFeedback(null);
    recordedWrongRef.current = false;
    taskStartRef.current = Date.now();
  }

  function startTask(task: VocabTask | undefined) {
    resetTaskState();
    if (task?.kind === 'listen') {
      speak(task.entry.translations[task.language].word, task.language);
    }
  }

  const finishRound = useCallback(async () => {
    const statsBefore = await loadStats();
    const learnXp = learnXpRef.current;
    const xpGained = Math.max(0, scoresRef.current[0] ?? 0) + learnXp;
    const stats = await recordRoundPlayed(xpGained, { dailyPhotoDone: isDaily });
    if (!isMountedRef.current) return;
    setSummary({
      xpGained,
      levelBefore: levelForXp(statsBefore.xp).level,
      level: levelForXp(stats.xp),
      streak: currentStreak(stats),
      leveledUpWords: leveledUpRef.current,
    });
    setPhase('result');
  }, [isDaily]);

  const startReview = useCallback(() => {
    if (isDaily) {
      finishRound();
      return;
    }
    const reviewTasks = buildReview(learnedRef.current, {
      progress: progressRef.current,
      languages: targetLanguages,
      playerCount,
      firstPlayer: firstPlayerRef.current,
      maxTasks: MAX_REVIEW_TASKS,
    });
    if (reviewTasks.length === 0) {
      finishRound();
      return;
    }
    setSelectedItemIndex(null);
    setTasks(reviewTasks);
    setTaskIndex(0);
    startTask(reviewTasks[0]);
    setPhase('review');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishRound, isDaily, playerCount, targetLanguages]);

  const startChallenges = useCallback(
    (forPhoto: RoundPhoto) => {
      const challenges = buildChallenges(forPhoto, {
        progress: progressRef.current,
        languages: targetLanguages,
        homeLanguage,
        playerCount,
        firstPlayer: firstPlayerRef.current,
        maxTasks: isDaily ? TASKS_DAILY : playerCount > 1 ? TASKS_PER_PHOTO_DUO : TASKS_PER_PHOTO_SOLO,
      });
      firstPlayerRef.current = (firstPlayerRef.current + 1) % playerCount;
      setSelectedItemIndex(null);
      if (challenges.length === 0) {
        setPhase('photoDone');
        return;
      }
      setTasks(challenges);
      setTaskIndex(0);
      startTask(challenges[0]);
      setPhase('challenge');
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [homeLanguage, isDaily, playerCount, targetLanguages]
  );

  const goalReached = useCallback(() => {
    if (isDaily) return photoCountRef.current >= 1;
    if (goal.type === 'photos') return photoCountRef.current >= goal.count;
    return newWordsRef.current >= goal.count;
  }, [goal, isDaily]);

  const loadNextPhoto = useCallback(async () => {
    const picker = pickerRef.current;
    if (!picker) return;
    if (goalReached()) {
      startReview();
      return;
    }
    setPhase('loading');
    setPhoto(null);

    let next: RoundPhoto | null = null;
    if (isDaily) {
      const daily = await getDailyPhotoAssetId();
      if (daily.assetId) next = await picker.byAssetId(daily.assetId);
      if (!next) {
        next = await picker.next(shownThisRoundRef.current);
        if (next) await setDailyPhotoAssetId(next.assetId);
      }
    } else {
      next = await picker.next(shownThisRoundRef.current);
    }
    if (!isMountedRef.current) return;

    if (!next) {
      if (photoCountRef.current === 0) {
        setErrorMessage(
          theme === 'all'
            ? 'In dieser Fotoquelle wurden keine Fotos mit erkennbaren Dingen gefunden.'
            : 'Zu diesem Thema wurden in dieser Fotoquelle keine passenden Fotos gefunden.'
        );
        return;
      }
      startReview();
      return;
    }

    photoCountRef.current += 1;
    setPhotoNumber(photoCountRef.current);
    for (const item of next.items) shownThisRoundRef.current.add(item.entry.key);
    const fresh = next.items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => wordState(progressRef.current, item.entry.key, targetLanguages).isNew)
      .slice(0, MAX_NEW_PER_PHOTO)
      .map(({ index }) => index);

    setPhoto(next);
    setNewItemIndices(fresh);
    setDiscovered(new Set());
    setSelectedItemIndex(null);
    resetTaskState();
    picker.prefetch();

    if (fresh.length > 0) setPhase('learn');
    else startChallenges(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goalReached, isDaily, startChallenges, startReview, targetLanguages, theme]);

  useEffect(() => {
    let isCancelled = false;
    setPhase('loading');
    setErrorMessage(null);
    setSummary(null);
    setPhoto(null);
    const zero = players.map(() => 0);
    scoresRef.current = zero;
    setScores(zero);
    setStreaks(players.map(() => 0));
    setNewWordsCount(0);
    shownThisRoundRef.current = new Set();
    learnedRef.current = [];
    photoCountRef.current = 0;
    newWordsRef.current = 0;
    firstPlayerRef.current = 0;
    leveledUpRef.current = 0;
    learnXpRef.current = 0;

    (async () => {
      try {
        const progress = await loadProgressMap();
        progressRef.current = progress;
        const picker = new PhotoPicker(source, theme, targetLanguages, progress);
        const candidateCount = await picker.init();
        if (isCancelled) return;
        if (candidateCount === 0) {
          setErrorMessage('In dieser Fotoquelle wurden keine Fotos gefunden.');
          return;
        }
        pickerRef.current = picker;
        await loadNextPhoto();
      } catch (error) {
        console.error('Vokabel-Runde konnte nicht geladen werden:', error);
        if (!isCancelled) setErrorMessage('Deine Fotos konnten nicht geladen werden.');
      }
    })();

    return () => {
      isCancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameKey]);

  function handlePhotoStageLayout(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout;
    setPhotoStageSize({ width, height });
  }

  function openCard(index: number | null) {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSelectedItemIndex(index);
  }

  // Entdecken: Karte zeigen, neues Wort als gelernt speichern.
  async function handleDiscover(index: number) {
    if (!photo) return;
    openCard(index);
    const item = photo.items[index];
    if (!item || !newItemIndices.includes(index) || discovered.has(index)) return;
    setDiscovered((previous) => new Set(previous).add(index));
    newWordsRef.current += 1;
    setNewWordsCount(newWordsRef.current);
    learnedRef.current.push({ photo, itemIndex: index });
    if (playerCount === 1) addPoints(0, LEARN_POINTS);
    learnXpRef.current += LEARN_POINTS;
    await recordLearned(progressRef.current, item.entry.key, targetLanguages, {
      uri: photo.uri,
      marker: item.marker,
    });
  }

  function goToNextTask() {
    const nextIndex = taskIndex + 1;
    if (nextIndex < tasks.length) {
      setTaskIndex(nextIndex);
      startTask(tasks[nextIndex]);
      return;
    }
    setFeedback(null);
    if (phase === 'review') finishRound();
    else setPhase('photoDone');
  }

  async function saveAnswer(task: VocabTask, isCorrect: boolean) {
    // Lernstand gehört dem Profil - bei zwei Spielern zählt nur Spieler 1.
    if (task.player !== 0 || !task.countsForProgress || !displayedPhoto) return;
    const item = task.itemIndex !== null ? task.photo.items[task.itemIndex] : null;
    const leveledUp = await recordAnswer(progressRef.current, task.entry.key, task.language, isCorrect, {
      uri: task.photo.uri,
      marker: item?.marker ?? null,
    });
    if (leveledUp) leveledUpRef.current += 1;
  }

  function handleCorrect(task: VocabTask) {
    const elapsed = Date.now() - taskStartRef.current;
    const streak = attempts === 0 ? streaks[task.player] : 0;
    const points = pointsFor(task, attempts, elapsed, streak);
    addPoints(task.player, points);
    setStreak(task.player, attempts === 0 ? (value) => value + 1 : 0);
    setFeedback({ text: `Richtig! +${points * pointMultiplier}`, isPositive: true });
    if (!recordedWrongRef.current) saveAnswer(task, true);
    setIsAnswered(true);
    later(goToNextTask, NEXT_TASK_DELAY_MS);
  }

  function handleWrong(task: VocabTask, final: boolean) {
    addPoints(task.player, -WRONG_PENALTY);
    setStreak(task.player, 0);
    if (!recordedWrongRef.current) {
      recordedWrongRef.current = true;
      saveAnswer(task, false);
    }
    if (final) {
      setIsAnswered(true);
      setRevealCorrect(true);
      setFeedback({ text: 'Leider falsch', isPositive: false });
      later(goToNextTask, REVEAL_DELAY_MS);
    } else {
      setFeedback({ text: `Nicht ganz - noch ${MAX_FIND_ATTEMPTS - attempts - 1} Versuch(e)`, isPositive: false });
    }
  }

  // "Finde …" / "Hör zu und finde …": Marker antippen.
  function handleFindTap(index: number) {
    if (!currentTask || isAnswered) return;
    if (index === currentTask.itemIndex) {
      handleCorrect(currentTask);
      return;
    }
    if (wrongMarkers.has(index)) return;
    setWrongMarkers((previous) => new Set(previous).add(index));
    const isFinal = attempts + 1 >= MAX_FIND_ATTEMPTS;
    handleWrong(currentTask, isFinal);
    setAttempts((value) => value + 1);
  }

  function handleNameAnswer(option: string) {
    if (!currentTask || isAnswered) return;
    setSelectedOption(option);
    if (option === currentTask.correctOption) handleCorrect(currentTask);
    else handleWrong(currentTask, true);
  }

  function handleYesNo(answer: boolean) {
    if (!currentTask || isAnswered) return;
    setSelectedOption(answer ? 'yes' : 'no');
    if (answer === currentTask.isTrue) {
      handleCorrect(currentTask);
      setRevealCorrect(true);
    } else {
      handleWrong(currentTask, true);
    }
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

  function handleOpenBook() {
    navigation.navigate('VocabBook', { homeLanguage, targetLanguages });
  }

  // MARK: - Darstellung

  const isPhotoPhase =
    (phase === 'learn' || phase === 'challenge' || phase === 'photoDone' || phase === 'review') &&
    displayedPhoto !== null &&
    !errorMessage;

  let progressLabel: string | null = null;
  if (phase === 'review') progressLabel = `Weißt du's noch? ${taskIndex + 1}/${tasks.length}`;
  else if (isPhotoPhase && isDaily) progressLabel = 'Tagesfoto · doppelte Punkte';
  else if (isPhotoPhase && goal.type === 'photos') progressLabel = `Foto ${photoNumber} von ${goal.count}`;
  else if (isPhotoPhase && goal.type === 'newWords')
    progressLabel = `Neue Wörter ${Math.min(newWordsCount, goal.count)}/${goal.count}`;

  const isChallenge = currentTask !== null;
  const markerMode: 'explore' | 'find' | 'focus' | 'hidden' = !currentTask
    ? 'explore'
    : currentTask.kind === 'find' || currentTask.kind === 'listen'
      ? 'find'
      : currentTask.kind === 'name'
        ? 'focus'
        : 'hidden';

  function renderMarkers(shownPhoto: RoundPhoto) {
    return shownPhoto.items.map((item, index) => {
      if (!item.marker) return null;
      const isTarget = currentTask?.itemIndex === index;
      if (markerMode === 'focus' && !isTarget) return null;
      if (markerMode === 'hidden' && !(revealCorrect && isTarget && currentTask?.isTrue)) return null;

      const isNew = phase === 'learn' && newItemIndices.includes(index) && !discovered.has(index);
      const isSelected = !isChallenge && index === selectedItemIndex;
      const isWrong = markerMode === 'find' && wrongMarkers.has(index);
      const isRevealedCorrect = isChallenge && isTarget && (revealCorrect || (isAnswered && !revealCorrect && feedback?.isPositive));
      const showPulse = isNew || (markerMode === 'focus' && isTarget && !isAnswered);

      let onPress: (() => void) | undefined;
      if (markerMode === 'find') onPress = () => handleFindTap(index);
      else if (!isChallenge) onPress = () => handleDiscover(index);

      return (
        <Pressable
          key={item.entry.key}
          style={[
            styles.vocabMarker,
            { left: `${item.marker.x * 100}%`, top: `${item.marker.y * 100}%` },
            isNew && styles.vocabMarkerNew,
            isSelected && styles.vocabMarkerSelected,
            isWrong && styles.vocabMarkerWrong,
            isRevealedCorrect && styles.vocabMarkerCorrect,
          ]}
          onPress={onPress}
          disabled={!onPress}
          accessibilityRole="button"
          accessibilityLabel={
            isChallenge ? 'Stelle im Foto' : `Vokabel entdecken: ${item.entry.translations[homeLanguage].word}`
          }
          hitSlop={spacing.sm}
        >
          {showPulse && <PulseRing />}
          <Ionicons
            name={isWrong ? 'close' : isRevealedCorrect ? 'checkmark' : isNew ? 'sparkles' : 'language-outline'}
            size={17}
            color={isSelected ? colors.primary : '#FFFFFF'}
          />
        </Pressable>
      );
    });
  }

  function renderScoreboard() {
    if (playerCount === 1) {
      return (
        <View style={styles.scoreRow}>
          <View style={styles.scorePill}>
            <Ionicons name="star" size={14} color={colors.favorite} />
            <Text style={styles.scoreText}>{scores[0]}</Text>
          </View>
          {streaks[0] >= 2 && (
            <View style={styles.scorePill}>
              <Ionicons name="flame" size={14} color={colors.danger} />
              <Text style={styles.scoreText}>{streaks[0]}er-Serie</Text>
            </View>
          )}
        </View>
      );
    }
    return (
      <View style={styles.scoreRow}>
        {players.map((player, index) => {
          const isActive = currentTask?.player === index;
          return (
            <View key={index} style={[styles.scorePill, isActive && styles.scorePillActive]}>
              <Text style={[styles.scoreName, isActive && styles.scoreTextActive]} numberOfLines={1}>
                {player.name}
              </Text>
              <Text style={[styles.scoreText, isActive && styles.scoreTextActive]}>{scores[index]}</Text>
            </View>
          );
        })}
      </View>
    );
  }

  function renderTaskPanel(task: VocabTask) {
    const word = task.entry.translations[task.language].word;
    const homeWord = task.entry.translations[homeLanguage].word;
    const languageName = languageLabel(task.language);
    const who = playerCount > 1 ? `${players[task.player].name} ist dran · ` : '';

    if (task.kind === 'find' || task.kind === 'listen') {
      const isListen = task.kind === 'listen';
      return (
        <View style={styles.taskPanel}>
          <Text style={styles.taskLabel}>
            {who}
            {isListen ? `Hör zu und tippe es an (${languageName})` : `Finde auf dem Foto (${languageName})`}
          </Text>
          <View style={styles.taskWordRow}>
            {(!isListen || isAnswered) && <Text style={styles.taskWord}>{word}</Text>}
            <Pressable
              style={[styles.speakButton, isListen && !isAnswered && styles.speakButtonLarge]}
              onPress={() => speak(word, task.language)}
              accessibilityRole="button"
              accessibilityLabel="Wort anhören"
              hitSlop={spacing.sm}
            >
              <Ionicons name="volume-high" size={isListen && !isAnswered ? 30 : 20} color={colors.primary} />
            </Pressable>
          </View>
          {isAnswered && <Text style={styles.taskHint}>= {homeWord}</Text>}
        </View>
      );
    }

    if (task.kind === 'name' && task.options && task.correctOption) {
      return (
        <View style={styles.taskPanel}>
          <Text style={styles.taskLabel}>
            {who}Wie heißt das auf {languageName}?
          </Text>
          <AnswerOptions
            options={task.options}
            selectedOption={selectedOption}
            correctOption={task.correctOption}
            isRevealed={isAnswered}
            onSelect={handleNameAnswer}
          />
        </View>
      );
    }

    const isSpot = task.kind === 'spot';
    const statement = task.statement ?? word;
    return (
      <View style={styles.taskPanel}>
        <Text style={styles.taskLabel}>
          {who}
          {isSpot ? `Ist das auf dem Foto? (${languageName})` : `Stimmt das? (${languageName})`}
        </Text>
        <View style={styles.taskWordRow}>
          <Text style={[styles.taskWord, !isSpot && styles.taskSentence]}>{statement}</Text>
          <Pressable
            style={styles.speakButton}
            onPress={() => speak(statement, task.language)}
            accessibilityRole="button"
            accessibilityLabel="Vorlesen"
            hitSlop={spacing.sm}
          >
            <Ionicons name="volume-high" size={20} color={colors.primary} />
          </Pressable>
        </View>
        {isAnswered && (
          <Text style={styles.taskHint}>
            = {isSpot ? homeWord : task.statementHome}
            {'  ·  '}
            {task.isTrue ? 'stimmt' : 'stimmt nicht'}
          </Text>
        )}
        <View style={styles.yesNoRow}>
          {[true, false].map((answer) => {
            const key = answer ? 'yes' : 'no';
            const isChosen = selectedOption === key;
            const isRight = isAnswered && answer === task.isTrue;
            return (
              <Pressable
                key={key}
                style={[
                  styles.yesNoButton,
                  isRight && styles.yesNoCorrect,
                  isAnswered && isChosen && !isRight && styles.yesNoWrong,
                ]}
                onPress={() => handleYesNo(answer)}
                disabled={isAnswered}
                accessibilityRole="button"
                accessibilityLabel={answer ? (isSpot ? 'Ja' : 'Stimmt') : isSpot ? 'Nein' : 'Stimmt nicht'}
              >
                <Ionicons name={answer ? 'checkmark' : 'close'} size={20} color={colors.textPrimary} />
                <Text style={styles.yesNoText}>{answer ? (isSpot ? 'Ja' : 'Stimmt') : isSpot ? 'Nein' : 'Stimmt nicht'}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  }

  const learnRemaining = newItemIndices.filter((index) => !discovered.has(index)).length;
  const selectedItem =
    !isChallenge && displayedPhoto && selectedItemIndex !== null ? displayedPhoto.items[selectedItemIndex] : null;

  function renderFooter() {
    if (phase === 'learn') {
      return (
        <Pressable
          style={styles.nextButton}
          onPress={() => photo && startChallenges(photo)}
          accessibilityRole="button"
          accessibilityLabel="Zu den Aufgaben"
        >
          <Text style={styles.nextButtonText}>
            {learnRemaining > 0 ? `Noch ${learnRemaining} neu · trotzdem los` : 'Los geht\u2019s!'}
          </Text>
        </Pressable>
      );
    }
    if (phase === 'photoDone') {
      return (
        <Pressable
          style={styles.nextButton}
          onPress={() => loadNextPhoto()}
          accessibilityRole="button"
          accessibilityLabel="Nächstes Foto"
        >
          <Text style={styles.nextButtonText}>{goalReached() ? 'Zum Abschluss' : 'Nächstes Foto'}</Text>
        </Pressable>
      );
    }
    return null;
  }

  let instruction: string | null = null;
  if (phase === 'learn') {
    instruction =
      learnRemaining > 0
        ? `Entdecke ${learnRemaining === 1 ? 'das neue Wort' : `${learnRemaining} neue Wörter`} – tippe die leuchtenden Marker an`
        : 'Alles entdeckt! Jetzt kommen die Aufgaben.';
  } else if (phase === 'photoDone') {
    instruction = 'Geschafft! Tippe Marker an, um Wörter nachzuschlagen.';
  }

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

      {isPhotoPhase && displayedPhoto && (
        <>
          {renderScoreboard()}
          {instruction && <Text style={styles.instruction}>{instruction}</Text>}
          <View style={styles.photoStage} onLayout={handlePhotoStageLayout}>
            {photoStageSize && (
              <Pressable
                onLongPress={() => setShowDiagnostics(true)}
                delayLongPress={800}
                style={[
                  styles.photoArea,
                  fitPhoto(displayedPhoto.aspectRatio, photoStageSize.width, photoStageSize.height),
                ]}
              >
                <ExpoImage source={{ uri: displayedPhoto.uri }} style={styles.photo} contentFit="contain" />
                {renderMarkers(displayedPhoto)}
                {feedback && (
                  <View
                    pointerEvents="none"
                    style={[styles.feedback, feedback.isPositive ? styles.feedbackPositive : styles.feedbackNegative]}
                  >
                    <Text style={styles.feedbackText}>{feedback.text}</Text>
                  </View>
                )}
              </Pressable>
            )}
          </View>

          {!isChallenge && displayedPhoto.items.some((item) => !item.marker) && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.sceneChipScroll}
              contentContainerStyle={styles.sceneChipRow}
            >
              {displayedPhoto.items.map((item, index) => {
                if (item.marker) return null;
                const isSelected = index === selectedItemIndex;
                const isNew = phase === 'learn' && newItemIndices.includes(index) && !discovered.has(index);
                return (
                  <Pressable
                    key={item.entry.key}
                    style={[styles.sceneChip, isSelected && styles.sceneChipSelected, isNew && styles.sceneChipNew]}
                    onPress={() => handleDiscover(index)}
                    accessibilityRole="button"
                    accessibilityLabel={`Vokabel entdecken: ${item.entry.translations[homeLanguage].word}`}
                  >
                    <Ionicons name={isNew ? 'sparkles' : 'language-outline'} size={14} color={colors.primary} />
                    <Text style={styles.sceneChipText}>{item.entry.translations[homeLanguage].word}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}

          {currentTask && renderTaskPanel(currentTask)}

          {selectedItem && (
            <View style={styles.cardPanel}>
              <Pressable
                style={styles.cardClose}
                onPress={() => openCard(null)}
                accessibilityRole="button"
                accessibilityLabel="Schließen"
                hitSlop={spacing.sm}
              >
                <Ionicons name="close" size={18} color={colors.textSecondary} />
              </Pressable>
              <VocabCard
                key={selectedItem.entry.key}
                entry={selectedItem.entry}
                homeLanguage={homeLanguage}
                targetLanguages={targetLanguages}
                photoSentences={truePhotoSentences(selectedItem)}
              />
            </View>
          )}

          <View style={styles.footer}>{renderFooter()}</View>
        </>
      )}

      {!isPhotoPhase && (
        <ScrollView contentContainerStyle={styles.content}>
          {phase === 'loading' && !errorMessage && (
            <>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.statusText}>
                {photoNumber === 0 ? 'Deine Fotos werden nach neuen Wörtern durchsucht …' : 'Nächstes Foto wird gesucht …'}
              </Text>
            </>
          )}

          {errorMessage && (
            <>
              <Text style={styles.statusText}>{errorMessage}</Text>
              <Pressable
                style={styles.secondaryButton}
                onPress={handleChangeGame}
                accessibilityRole="button"
                accessibilityLabel="Zurück zur Spielauswahl"
              >
                <Text style={styles.secondaryButtonText}>Zurück</Text>
              </Pressable>
            </>
          )}

          {phase === 'result' && summary && (
            <ResultView
              players={players.map((player) => player.name)}
              scores={scores}
              summary={summary}
              learned={learnedRef.current.map(({ photo: learnedPhoto, itemIndex }) => learnedPhoto.items[itemIndex].entry)}
              homeLanguage={homeLanguage}
              targetLanguages={targetLanguages}
              isDaily={isDaily}
              onRestart={handleRestart}
              onOpenBook={handleOpenBook}
              onChangeGame={handleChangeGame}
            />
          )}
        </ScrollView>
      )}

      <Modal visible={showDiagnostics} transparent animationType="fade" onRequestClose={() => setShowDiagnostics(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setShowDiagnostics(false)}>
          <View style={styles.diagnostics}>
            <Text style={styles.diagnosticsTitle}>Erkennung (Diagnose)</Text>
            <ScrollView style={styles.diagnosticsList}>
              {(displayedPhoto?.rawHits ?? []).map((hit, index) => (
                <Text key={index} style={styles.diagnosticsLine}>
                  {hit.source} · {hit.identifier} · {Math.round(hit.confidence * 100)}%
                  {hit.width > 0 ? ` · @${hit.x.toFixed(2)},${hit.y.toFixed(2)}` : ''}
                  {hit.color ? ` · rgb(${hit.color.join(',')})` : ''}
                </Text>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

interface ResultViewProps {
  players: string[];
  scores: number[];
  summary: RoundSummary;
  learned: VocabEntry[];
  homeLanguage: RootStackParamList['VocabGame']['homeLanguage'];
  targetLanguages: RootStackParamList['VocabGame']['targetLanguages'];
  isDaily: boolean;
  onRestart: () => void;
  onOpenBook: () => void;
  onChangeGame: () => void;
}

function ResultView({
  players,
  scores,
  summary,
  learned,
  homeLanguage,
  targetLanguages,
  isDaily,
  onRestart,
  onOpenBook,
  onChangeGame,
}: ResultViewProps) {
  let heading = isDaily ? 'Tagesfoto geschafft!' : 'Runde geschafft!';
  if (players.length > 1) {
    const best = Math.max(...scores);
    const winners = players.filter((_, index) => scores[index] === best);
    heading = winners.length > 1 ? 'Unentschieden!' : `${winners[0]} gewinnt!`;
  }
  const levelProgress = summary.level.needed > 0 ? summary.level.current / summary.level.needed : 0;
  const isLevelUp = summary.level.level > summary.levelBefore;

  return (
    <View style={styles.resultBox}>
      <Text style={styles.heading}>{heading}</Text>

      <View style={styles.resultScores}>
        {players.map((name, index) => (
          <View key={index} style={styles.resultScore}>
            {players.length > 1 && <Text style={styles.resultScoreName}>{name}</Text>}
            <Text style={styles.resultScoreValue}>{scores[index]}</Text>
            <Text style={styles.resultScoreUnit}>Punkte</Text>
          </View>
        ))}
      </View>

      <View style={styles.levelCard}>
        <Text style={styles.levelTitle}>{isLevelUp ? `Level ${summary.level.level} erreicht!` : `Level ${summary.level.level}`}</Text>
        <View style={styles.levelBar}>
          <View style={[styles.levelBarFill, { width: `${Math.round(levelProgress * 100)}%` }]} />
        </View>
        <Text style={styles.levelMeta}>
          +{summary.xpGained} XP · {summary.level.current}/{summary.level.needed} bis Level {summary.level.level + 1}
        </Text>
        <View style={styles.levelStats}>
          <Text style={styles.levelStat}>
            <Ionicons name="flame" size={14} color={colors.danger} /> {summary.streak} {summary.streak === 1 ? 'Tag' : 'Tage'} in Folge
          </Text>
          <Text style={styles.levelStat}>
            <Ionicons name="sparkles" size={14} color={colors.primary} /> {learned.length} neu
          </Text>
          <Text style={styles.levelStat}>
            <Ionicons name="trending-up" size={14} color={colors.success} /> {summary.leveledUpWords} gefestigt
          </Text>
        </View>
      </View>

      {learned.length > 0 && (
        <View style={styles.learnedList}>
          <Text style={styles.sectionLabel}>Neu gelernt</Text>
          {learned.map((entry) => (
            <Text key={entry.key} style={styles.learnedLine}>
              {entry.translations[homeLanguage].word} →{' '}
              {targetLanguages.map((language) => entry.translations[language].word).join(' · ')}
            </Text>
          ))}
        </View>
      )}

      <Pressable style={styles.restartButton} onPress={onRestart} accessibilityRole="button">
        <Text style={styles.restartButtonText}>{isDaily ? 'Normale Runde' : 'Nochmal spielen'}</Text>
      </Pressable>
      <Pressable style={styles.secondaryButton} onPress={onOpenBook} accessibilityRole="button">
        <Text style={styles.secondaryButtonText}>Mein Vokabelbuch</Text>
      </Pressable>
      <Pressable style={styles.secondaryButton} onPress={onChangeGame} accessibilityRole="button">
        <Text style={styles.secondaryButtonText}>Anderes Spiel starten</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    flexGrow: 1,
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
    paddingBottom: spacing.xs,
  },
  progressText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'right',
  },
  scoreRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
  },
  scorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: '50%',
  },
  scorePillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  scoreName: {
    ...typography.caption,
    color: colors.textPrimary,
    flexShrink: 1,
  },
  scoreText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  scoreTextActive: {
    color: colors.textOnPrimary,
  },
  instruction: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
  },
  photoStage: {
    flex: 1,
    marginHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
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
  // Nur Umriss + Zeichen, damit das Foto darunter sichtbar bleibt.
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
  vocabMarkerNew: {
    backgroundColor: 'rgba(124, 92, 230, 0.55)',
  },
  vocabMarkerSelected: {
    backgroundColor: '#FFFFFF',
    borderColor: colors.primary,
  },
  vocabMarkerWrong: {
    backgroundColor: 'rgba(225, 35, 78, 0.8)',
  },
  vocabMarkerCorrect: {
    backgroundColor: 'rgba(34, 164, 93, 0.9)',
  },
  pulseRing: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    opacity: 0.8,
  },
  feedback: {
    position: 'absolute',
    top: spacing.sm,
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999,
  },
  feedbackPositive: {
    backgroundColor: colors.success,
  },
  feedbackNegative: {
    backgroundColor: colors.danger,
  },
  feedbackText: {
    ...typography.caption,
    fontWeight: '700',
    color: '#FFFFFF',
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
  sceneChipNew: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  sceneChipText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  taskPanel: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  taskLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  taskWordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  taskWord: {
    ...typography.heading,
    fontSize: 24,
    fontWeight: '800',
    color: colors.primary,
    flexShrink: 1,
  },
  taskSentence: {
    fontSize: 19,
  },
  taskHint: {
    ...typography.body,
    color: colors.textSecondary,
  },
  speakButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  speakButtonLarge: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  yesNoRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  yesNoButton: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  yesNoCorrect: {
    backgroundColor: '#DDF5E7',
    borderColor: colors.success,
  },
  yesNoWrong: {
    backgroundColor: '#FCE1E7',
    borderColor: colors.danger,
  },
  yesNoText: {
    ...typography.button,
    fontSize: 15,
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
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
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
  resultBox: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.md,
  },
  resultScores: {
    flexDirection: 'row',
    gap: spacing.xl,
  },
  resultScore: {
    alignItems: 'center',
  },
  resultScoreName: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  resultScoreValue: {
    ...typography.title,
    fontSize: 36,
    color: colors.primary,
  },
  resultScoreUnit: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  levelCard: {
    width: '100%',
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.primarySoft,
    gap: spacing.xs,
  },
  levelTitle: {
    ...typography.heading,
    fontSize: 18,
    color: colors.textPrimary,
  },
  levelBar: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  levelBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  levelMeta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  levelStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  levelStat: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  learnedList: {
    width: '100%',
    gap: spacing.xs,
  },
  sectionLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  learnedLine: {
    ...typography.body,
    color: colors.textPrimary,
  },
  restartButton: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: 220,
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
    minWidth: 220,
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  diagnostics: {
    maxHeight: '70%',
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: spacing.sm,
  },
  diagnosticsTitle: {
    ...typography.heading,
    fontSize: 17,
    color: colors.textPrimary,
  },
  diagnosticsList: {
    flexGrow: 0,
  },
  diagnosticsLine: {
    ...typography.caption,
    color: colors.textPrimary,
    marginBottom: 2,
  },
});
