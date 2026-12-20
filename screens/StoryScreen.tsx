// Lerngeschichten: Die On-Device-KI erzählt aus eigenen Fotos (mit deren
// Wörtern, Ort, Datum und Erinnerungen) eine kurze Geschichte in der
// Lernsprache - mit Vorlesen, Umschrift und deutscher Übersetzung.
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { RootStackParamList } from '../types/navigation';
import { colors, radius, spacing, typography, MIN_TOUCH_TARGET } from '../theme';
import { InfoCard, PrimaryButton, ScreenHeader, SpeakButton } from '../components/language/LanguageUI';
import { LEARNING_LANGUAGES } from '../services/languageConfig';
import { createStory, speak } from '../services/languageService';
import {
  deleteStory,
  listStories,
  listStoryPhotoCandidates,
  SavedStory,
  saveStory,
} from '../db/vocabularyRepository';

type Props = NativeStackScreenProps<RootStackParamList, 'Story'>;

const PHOTOS_PER_STORY = 4;

export function StoryScreen({ route, navigation }: Props) {
  const { language } = route.params;
  const config = LEARNING_LANGUAGES[language];
  const [stories, setStories] = useState<SavedStory[]>([]);
  const [openStory, setOpenStory] = useState<SavedStory | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showGerman, setShowGerman] = useState(false);

  const reload = useCallback(async () => {
    const saved = await listStories(language);
    setStories(saved);
    return saved;
  }, [language]);

  useEffect(() => {
    reload().catch((loadError) => console.error('Geschichten konnten nicht geladen werden:', loadError));
    return () => {
      Speech.stop();
    };
  }, [reload]);

  async function handleGenerate() {
    setIsGenerating(true);
    setError(null);
    try {
      const photos = await listStoryPhotoCandidates(language, PHOTOS_PER_STORY);
      if (photos.length < 2) {
        setError('Sammle zuerst Wörter auf mindestens zwei verschiedenen Fotos.');
        return;
      }
      const story = await createStory(language, photos);
      if (story.lines.length === 0) {
        setError('Die KI hat diesmal keine Geschichte geschrieben. Versuch es gleich nochmal.');
        return;
      }
      const id = await saveStory(language, story.title, story.lines);
      const saved = await reload();
      setOpenStory(saved.find((entry) => entry.id === id) ?? null);
      setShowGerman(false);
    } catch (generateError) {
      console.error('Geschichte fehlgeschlagen:', generateError);
      setError('Die Geschichte konnte nicht erstellt werden. Ist Apple Intelligence aktiv und sind die Sprachpakete geladen?');
    } finally {
      setIsGenerating(false);
    }
  }

  function readAll(story: SavedStory) {
    speak(story.lines.map((line) => line.text).join(' '), language);
  }

  function confirmDelete(story: SavedStory) {
    Alert.alert('Geschichte löschen?', story.title, [
      { text: 'Abbrechen', style: 'cancel' },
      {
        text: 'Löschen',
        style: 'destructive',
        onPress: async () => {
          await deleteStory(story.id);
          if (openStory?.id === story.id) setOpenStory(null);
          await reload();
        },
      },
    ]);
  }

  if (openStory) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <ScreenHeader
            title={config.flag}
            onBack={() => {
              Speech.stop();
              setOpenStory(null);
            }}
            right={
              <Pressable
                onPress={() => setShowGerman((value) => !value)}
                accessibilityRole="button"
                accessibilityLabel={showGerman ? 'Deutsche Übersetzung ausblenden' : 'Deutsche Übersetzung zeigen'}
                hitSlop={spacing.sm}
              >
                <Text style={styles.toggle}>{showGerman ? 'DE aus' : 'DE'}</Text>
              </Pressable>
            }
          />
          <Text style={styles.storyTitle}>{openStory.title}</Text>
          <PrimaryButton title="Alles vorlesen" icon="play-circle-outline" variant="secondary" onPress={() => readAll(openStory)} />

          {openStory.lines.map((line, index) => (
            <View key={`${line.assetId}-${index}`} style={styles.line}>
              <Image source={{ uri: line.photoUri }} style={styles.linePhoto} contentFit="cover" />
              <View style={styles.lineTextRow}>
                <View style={styles.lineTextColumn}>
                  <Text style={styles.lineText}>{line.text}</Text>
                  {line.transliteration ? <Text style={styles.lineTranslit}>{line.transliteration}</Text> : null}
                  {showGerman && line.german ? <Text style={styles.lineGerman}>{line.german}</Text> : null}
                </View>
                <SpeakButton onPress={() => speak(line.text, language)} />
              </View>
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title="Geschichten" onBack={() => navigation.goBack()} />
        <Text style={styles.intro}>
          Die KI wählt {PHOTOS_PER_STORY} deiner Fotos mit gesammelten Wörtern und erzählt daraus eine kurze Geschichte auf{' '}
          {config.name} - passend zu Ort, Datum und deinen Erinnerungen.
        </Text>

        {error ? <InfoCard tone="warning" text={error} /> : null}

        <PrimaryButton
          title={isGenerating ? 'Schreibe Geschichte …' : 'Neue Geschichte'}
          icon="sparkles-outline"
          loading={isGenerating}
          onPress={handleGenerate}
        />
        {isGenerating ? (
          <View style={styles.generating}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.generatingText}>Das dauert auf dem iPhone ein paar Sekunden.</Text>
          </View>
        ) : null}

        {stories.length > 0 ? <Text style={styles.sectionLabel}>Deine Geschichten</Text> : null}
        {stories.map((story) => (
          <Pressable
            key={story.id}
            style={styles.storyRow}
            onPress={() => {
              setShowGerman(false);
              setOpenStory(story);
            }}
            accessibilityRole="button"
            accessibilityLabel={`Geschichte öffnen: ${story.title}`}
          >
            {story.lines[0] ? <Image source={{ uri: story.lines[0].photoUri }} style={styles.storyThumb} contentFit="cover" /> : null}
            <View style={styles.storyRowText}>
              <Text style={styles.storyRowTitle} numberOfLines={2}>
                {story.title}
              </Text>
              <Text style={styles.storyRowDate}>{new Date(story.createdAt).toLocaleDateString('de-DE')}</Text>
            </View>
            <Pressable
              onPress={() => confirmDelete(story)}
              accessibilityRole="button"
              accessibilityLabel="Geschichte löschen"
              hitSlop={spacing.sm}
              style={styles.deleteButton}
            >
              <Ionicons name="trash-outline" size={20} color={colors.textSecondary} />
            </Pressable>
          </Pressable>
        ))}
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
  intro: {
    ...typography.body,
    color: colors.textSecondary,
  },
  toggle: {
    ...typography.button,
    color: colors.primary,
  },
  generating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  generatingText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  sectionLabel: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  storyTitle: {
    ...typography.title,
    color: colors.textPrimary,
  },
  line: {
    gap: spacing.md,
  },
  linePhoto: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
  },
  lineTextRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  lineTextColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  lineText: {
    ...typography.heading,
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  lineTranslit: {
    ...typography.caption,
    fontStyle: 'italic',
    color: colors.textSecondary,
  },
  lineGerman: {
    ...typography.body,
    color: colors.primaryDark,
  },
  storyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  storyThumb: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
  },
  storyRowText: {
    flex: 1,
    gap: 2,
  },
  storyRowTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  storyRowDate: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  deleteButton: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
