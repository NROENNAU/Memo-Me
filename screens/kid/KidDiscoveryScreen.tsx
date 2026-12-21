// Kinder-Modus, Entdecken: ein eigenes Foto mit großen Bildsymbol-Blasen.
// Antippen spricht das Wort in der Lernsprache (zweimal) und sammelt es
// automatisch. Der Papagei spricht das zuletzt gehörte Wort langsam nach.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import { RootStackParamList } from '../../types/navigation';
import { radius, spacing } from '../../theme';
import { BigEmojiButton, KidTopBar, kidColors, RoundIconButton, useBounce, usePulse } from '../../components/kid/KidUI';
import { CandidatePhoto, listCandidatePhotos } from '../../services/mediaLibraryService';
import { shuffle } from '../../services/quizService';
import { saveWordFromPhoto, translateWords, WordEntry } from '../../services/languageService';
import {
  KidPhoto,
  prepareKidPhoto,
  sayGerman,
  sayWord,
  stopSpeaking,
  successFeedback,
  tapFeedback,
} from '../../services/kidLanguageService';

type Props = NativeStackScreenProps<RootStackParamList, 'KidDiscovery'>;

const CANDIDATE_POOL_SIZE = 80;

// Feste Plätze für bis zu vier Blasen in den Ecken des Fotos.
const BUBBLE_POSITIONS = [
  { top: spacing.md, left: spacing.md },
  { top: spacing.md, right: spacing.md },
  { bottom: spacing.md, left: spacing.md },
  { bottom: spacing.md, right: spacing.md },
];

interface Bubble {
  emoji: string;
  entry: WordEntry;
}

interface Current {
  kidPhoto: KidPhoto;
  bubbles: Bubble[];
}

export function KidDiscoveryScreen({ route, navigation }: Props) {
  const { language, source } = route.params;
  const candidatesRef = useRef<CandidatePhoto[]>([]);
  const pointerRef = useRef(0);
  const [current, setCurrent] = useState<Current | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExhausted, setIsExhausted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [lastWord, setLastWord] = useState<string | null>(null);
  const [heard, setHeard] = useState<Set<string>>(new Set());
  const [photoCount, setPhotoCount] = useState(0);

  const loadNext = useCallback(async () => {
    setIsLoading(true);
    setHeard(new Set());
    try {
      while (pointerRef.current < candidatesRef.current.length) {
        const candidate = candidatesRef.current[pointerRef.current];
        pointerRef.current += 1;
        let kidPhoto: KidPhoto | null = null;
        try {
          kidPhoto = await prepareKidPhoto(candidate);
        } catch (error) {
          console.warn('Foto konnte nicht vorbereitet werden:', error);
        }
        if (!kidPhoto) continue;
        const entries = await translateWords(
          kidPhoto.words.map((word) => word.wordEn),
          language
        );
        setCurrent({
          kidPhoto,
          bubbles: kidPhoto.words.map((word, index) => ({ emoji: word.emoji, entry: entries[index] })),
        });
        setPhotoCount((count) => count + 1);
        return;
      }
      setCurrent(null);
      setIsExhausted(true);
      sayGerman('Du hast alle Bilder angeschaut. Super!');
    } catch (error) {
      console.error('Kinder-Entdecken fehlgeschlagen:', error);
      setFailed(true);
      sayGerman('Hier klemmt etwas. Bitte frag Mama oder Papa.');
    } finally {
      setIsLoading(false);
    }
  }, [language]);

  useEffect(() => {
    let cancelled = false;
    listCandidatePhotos(source, CANDIDATE_POOL_SIZE)
      .then(async (candidates) => {
        if (cancelled) return;
        candidatesRef.current = shuffle(candidates);
        await loadNext();
        if (!cancelled) sayGerman('Tipp auf ein Bild!');
      })
      .catch((error) => {
        console.error('Fotos konnten nicht geladen werden:', error);
        if (!cancelled) {
          setFailed(true);
          setIsLoading(false);
        }
      });
    return () => {
      cancelled = true;
      stopSpeaking();
    };
  }, [source, loadNext]);

  async function handleBubble(bubble: Bubble) {
    if (!current) return;
    sayWord(bubble.entry.word, language, { twice: true });
    setLastWord(bubble.entry.word);
    const firstTime = !heard.has(bubble.entry.wordEn);
    setHeard((previous) => new Set(previous).add(bubble.entry.wordEn));
    if (firstTime) successFeedback();
    try {
      await saveWordFromPhoto(bubble.entry, language, current.kidPhoto.photo);
    } catch (error) {
      console.error('Wort konnte nicht gesammelt werden:', error);
    }
  }

  function handleNext() {
    stopSpeaking();
    setLastWord(null);
    loadNext();
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <KidTopBar
          left={<RoundIconButton icon="arrow-back" onPress={() => navigation.goBack()} label="Zurück" />}
          right={
            <RoundIconButton
              emoji="🦜"
              color={kidColors.grass}
              onPress={() => (lastWord ? sayWord(lastWord, language, { slow: true }) : sayGerman('Tipp auf ein Bild!'))}
              label="Langsam nochmal"
            />
          }
        />

        <View style={styles.photoFrame}>
          {current ? (
            <>
              <Image source={{ uri: current.kidPhoto.photo.photoUri }} style={styles.photo} contentFit="cover" transition={200} />
              {current.bubbles.map((bubble, index) => (
                <BubbleButton
                  key={`${photoCount}-${bubble.entry.wordEn}`}
                  bubble={bubble}
                  position={BUBBLE_POSITIONS[index]}
                  heard={heard.has(bubble.entry.wordEn)}
                  pulse={heard.size === 0}
                  onPress={() => handleBubble(bubble)}
                />
              ))}
            </>
          ) : null}
          {isLoading ? (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color="#fff" />
            </View>
          ) : null}
          {(isExhausted || failed) && !current ? (
            <View style={styles.loading}>
              <Text style={styles.bigEmoji}>{failed ? '🙋' : '🎉'}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.footer}>
          {isExhausted || failed ? (
            <BigEmojiButton emoji="🏠" color={kidColors.sun} size={110} label="Zurück zum Start" onPress={() => navigation.goBack()} />
          ) : (
            <BigEmojiButton
              emoji="➡️"
              color={kidColors.grass}
              size={110}
              label="Nächstes Foto"
              disabled={isLoading}
              highlighted={heard.size > 0 && current !== null && heard.size >= current.bubbles.length}
              onPress={handleNext}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

function BubbleButton({
  bubble,
  position,
  heard,
  pulse,
  onPress,
}: {
  bubble: Bubble;
  position: object;
  heard: boolean;
  pulse: boolean;
  onPress: () => void;
}) {
  const [taps, setTaps] = useState(0);
  const bounce = useBounce(taps);
  const pulseScale = usePulse(pulse);
  return (
    <Animated.View style={[styles.bubbleWrap, position, { transform: [{ scale: Animated.multiply(bounce, pulseScale) }] }]}>
      <Pressable
        onPress={() => {
          tapFeedback();
          setTaps((value) => value + 1);
          onPress();
        }}
        style={[styles.bubble, heard && styles.bubbleHeard]}
        accessibilityRole="button"
        accessibilityLabel={bubble.entry.word}
      >
        <Text style={styles.bubbleEmoji}>{bubble.emoji}</Text>
        {heard ? <Text style={styles.heardStar}>⭐</Text> : null}
      </Pressable>
    </Animated.View>
  );
}

const BUBBLE_SIZE = 88;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: kidColors.background,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  photoFrame: {
    flex: 1,
    borderRadius: radius.lg * 1.5,
    overflow: 'hidden',
    backgroundColor: '#E8E2D6',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  bigEmoji: {
    fontSize: 96,
  },
  bubbleWrap: {
    position: 'absolute',
  },
  bubble: {
    width: BUBBLE_SIZE,
    height: BUBBLE_SIZE,
    borderRadius: BUBBLE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 4,
    borderColor: kidColors.sun,
  },
  bubbleHeard: {
    borderColor: kidColors.grass,
  },
  bubbleEmoji: {
    fontSize: 46,
  },
  heardStar: {
    position: 'absolute',
    top: -6,
    right: -6,
    fontSize: 24,
  },
  footer: {
    alignItems: 'center',
  },
});
