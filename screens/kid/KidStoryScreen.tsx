// Kinder-Modus, Bilderbuch: Die On-Device-KI erzählt aus eigenen Fotos eine
// kurze Geschichte. Jede Seite ist ein ganzes Foto und wird automatisch
// vorgelesen; Wischen blättert um, die deutsche Flagge liest auf Deutsch vor.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import { RootStackParamList } from '../../types/navigation';
import { radius, spacing } from '../../theme';
import { BigEmojiButton, KidTopBar, kidColors, RoundIconButton } from '../../components/kid/KidUI';
import { createStory } from '../../services/languageService';
import { sayGerman, sayText, stopSpeaking, successFeedback, tapFeedback } from '../../services/kidLanguageService';
import { listStories, listStoryPhotoCandidates, SavedStory, saveStory, StoryLine } from '../../db/vocabularyRepository';

type Props = NativeStackScreenProps<RootStackParamList, 'KidStory'>;

const PHOTOS_PER_STORY = 4;

export function KidStoryScreen({ route, navigation }: Props) {
  const { language } = route.params;
  const [stories, setStories] = useState<SavedStory[] | null>(null);
  const [openStory, setOpenStory] = useState<SavedStory | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const reload = useCallback(async () => {
    const saved = await listStories(language);
    setStories(saved);
    return saved;
  }, [language]);

  useEffect(() => {
    reload()
      .then((saved) => sayGerman(saved.length > 0 ? 'Such dir ein Buch aus, oder tipp auf den Zauberstern für ein neues!' : 'Tipp auf den Zauberstern!'))
      .catch((error) => console.error('Bilderbücher konnten nicht geladen werden:', error));
    return () => stopSpeaking();
  }, [reload]);

  async function handleCreate() {
    setIsGenerating(true);
    sayGerman('Ich mache dir ein Bilderbuch. Einen Moment!');
    try {
      const photos = await listStoryPhotoCandidates(language, PHOTOS_PER_STORY);
      if (photos.length < 2) {
        sayGerman('Schau dir erst noch ein paar Bilder an.');
        return;
      }
      const story = await createStory(language, photos);
      if (story.lines.length === 0) {
        sayGerman('Das hat nicht geklappt. Versuch es nochmal!');
        return;
      }
      const id = await saveStory(language, story.title, story.lines);
      const saved = await reload();
      successFeedback();
      setOpenStory(saved.find((entry) => entry.id === id) ?? null);
    } catch (error) {
      console.error('Bilderbuch fehlgeschlagen:', error);
      sayGerman('Das hat nicht geklappt. Bitte frag Mama oder Papa.');
    } finally {
      setIsGenerating(false);
    }
  }

  if (openStory) {
    return (
      <StoryReader
        story={openStory}
        language={language}
        onClose={() => {
          stopSpeaking();
          setOpenStory(null);
        }}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <KidTopBar left={<RoundIconButton icon="arrow-back" onPress={() => navigation.goBack()} label="Zurück" />} />

        <View style={styles.create}>
          {isGenerating ? <Sparkle /> : <BigEmojiButton emoji="✨" color={kidColors.grape} size={150} label="Neues Bilderbuch" highlighted onPress={handleCreate} />}
        </View>

        {stories === null ? (
          <ActivityIndicator size="large" />
        ) : (
          <View style={styles.books}>
            {stories.map((story) => (
              <Pressable
                key={story.id}
                style={styles.book}
                onPress={() => {
                  tapFeedback();
                  setOpenStory(story);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Bilderbuch: ${story.title}`}
              >
                {story.lines[0] ? <Image source={{ uri: story.lines[0].photoUri }} style={styles.bookCover} contentFit="cover" /> : null}
                <Text style={styles.bookBadge}>📖</Text>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Sparkle() {
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 1400, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [spin]);
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <Animated.Text style={[styles.sparkle, { transform: [{ rotate }] }]} accessibilityLabel="Bilderbuch wird gemacht">
      ✨
    </Animated.Text>
  );
}

function StoryReader({
  story,
  language,
  onClose,
}: {
  story: SavedStory;
  language: Parameters<typeof sayText>[1];
  onClose: () => void;
}) {
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);

  const readPage = useCallback(
    (index: number) => {
      const line = story.lines[index];
      if (!line) return;
      sayText(index === 0 ? `${story.title}. ${line.text}` : line.text, language);
    },
    [story, language]
  );

  useEffect(() => {
    readPage(0);
  }, [readPage]);

  function handleScrollEnd(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const next = Math.round(event.nativeEvent.contentOffset.x / width);
    if (next !== page) {
      setPage(next);
      tapFeedback();
      readPage(next);
    }
  }

  const currentLine: StoryLine | undefined = story.lines[page];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.readerTop}>
        <KidTopBar
          left={<RoundIconButton icon="close" onPress={onClose} label="Buch schließen" />}
          right={
            <View style={styles.readerActions}>
              <RoundIconButton emoji="🇩🇪" onPress={() => currentLine?.german && sayGerman(currentLine.german)} label="Auf Deutsch vorlesen" />
              <RoundIconButton emoji="🔊" color={kidColors.sun} onPress={() => readPage(page)} label="Nochmal vorlesen" />
            </View>
          }
        />
      </View>
      <FlatList
        data={story.lines}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(line, index) => `${line.assetId}-${index}`}
        onMomentumScrollEnd={handleScrollEnd}
        renderItem={({ item }) => (
          <View style={[styles.page, { width }]}>
            <Image source={{ uri: item.photoUri }} style={styles.pagePhoto} contentFit="cover" />
          </View>
        )}
      />
      <View style={styles.dots}>
        {story.lines.map((_, index) => (
          <View key={index} style={[styles.dot, index === page && styles.dotActive]} />
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: kidColors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.xl,
  },
  create: {
    alignItems: 'center',
    minHeight: 160,
    justifyContent: 'center',
  },
  sparkle: {
    fontSize: 110,
  },
  books: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    justifyContent: 'center',
  },
  book: {
    width: '46%',
    aspectRatio: 3 / 4,
    borderRadius: radius.lg * 1.5,
    overflow: 'hidden',
    backgroundColor: '#E8E2D6',
    borderWidth: 5,
    borderColor: kidColors.grape,
  },
  bookCover: {
    width: '100%',
    height: '100%',
  },
  bookBadge: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    fontSize: 36,
  },
  readerTop: {
    padding: spacing.lg,
  },
  readerActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  page: {
    paddingHorizontal: spacing.lg,
  },
  pagePhoto: {
    flex: 1,
    borderRadius: radius.lg * 1.5,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  dotActive: {
    backgroundColor: kidColors.grape,
    width: 28,
  },
});
