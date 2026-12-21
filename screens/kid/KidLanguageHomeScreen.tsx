// Kinder-Modus, Start: vier große Bild-Knöpfe (Entdecken, Spielen, Bilderbuch,
// Sticker-Album), Flaggen zum Sprachwechsel (falls freigegeben) und das
// Eltern-Schloss. Kein Text - alle Hinweise kommen als Sprachansage.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { RootStackParamList } from '../../types/navigation';
import { PhotoSource } from '../../types/PhotoSource';
import { spacing } from '../../theme';
import { BigEmojiButton, KidTopBar, kidColors, ParentLock, RoundIconButton } from '../../components/kid/KidUI';
import { LanguageCode, LEARNING_LANGUAGES } from '../../services/languageConfig';
import { checkReadiness, translationsReady } from '../../services/languageService';
import { countKidWords, KID_MIN_WORDS, sayGerman, stopSpeaking } from '../../services/kidLanguageService';
import { getLearningLanguage, saveLearningLanguage, listStoryPhotoCandidates } from '../../db/vocabularyRepository';
import { getKidLanguages, getKidPhotoSource, listStickers } from '../../db/kidRepository';

type Props = NativeStackScreenProps<RootStackParamList, 'LanguageHome'>;

interface HomeState {
  languages: LanguageCode[];
  language: LanguageCode;
  source: PhotoSource;
  ready: boolean;
  modelReady: boolean;
  wordCount: number;
  storyPhotoCount: number;
  stickers: string[];
}

export function KidLanguageHomeScreen({ route, navigation }: Props) {
  const [state, setState] = useState<HomeState | null>(null);
  const greeted = useRef(false);

  const load = useCallback(async () => {
    const [languages, saved, kidSource] = await Promise.all([getKidLanguages(), getLearningLanguage(), getKidPhotoSource()]);
    const language = saved && languages.includes(saved) ? saved : languages[0];
    const [readiness, wordCount, storyPhotos, stickers] = await Promise.all([
      checkReadiness(language),
      countKidWords(language),
      listStoryPhotoCandidates(language, 2),
      listStickers(),
    ]);
    setState({
      languages,
      language,
      source: route.params?.source ?? kidSource,
      ready: translationsReady(readiness),
      modelReady: readiness.model === 'available',
      wordCount,
      storyPhotoCount: storyPhotos.length,
      stickers,
    });
    return translationsReady(readiness);
  }, [route.params?.source]);

  useFocusEffect(
    useCallback(() => {
      load()
        .then((ready) => {
          if (greeted.current) return;
          greeted.current = true;
          sayGerman(ready ? 'Hallo! Was möchtest du machen?' : 'Hallo! Bitte frag Mama oder Papa, ob sie mir helfen.');
        })
        .catch((error) => console.error('Kinder-Start konnte nicht geladen werden:', error));
    }, [load])
  );

  useEffect(() => () => stopSpeaking(), []);

  async function handleLanguage(code: LanguageCode) {
    if (!state || code === state.language) return;
    await saveLearningLanguage(code);
    sayGerman(LEARNING_LANGUAGES[code].name);
    await load();
  }

  function needsParent(): boolean {
    if (state?.ready) return false;
    sayGerman('Bitte frag Mama oder Papa, ob sie mir helfen.');
    return true;
  }

  function openDiscovery() {
    if (!state || needsParent()) return;
    navigation.navigate('KidDiscovery', { language: state.language, source: state.source });
  }

  function openQuiz() {
    if (!state || needsParent()) return;
    if (state.wordCount < KID_MIN_WORDS) {
      sayGerman('Schau dir erst ein paar Bilder an. Tipp auf die Augen!');
      return;
    }
    navigation.navigate('KidQuiz', { language: state.language, source: state.source });
  }

  function openStory() {
    if (!state || needsParent()) return;
    if (!state.modelReady) {
      sayGerman('Das Bilderbuch geht gerade nicht. Frag Mama oder Papa.');
      return;
    }
    if (state.storyPhotoCount < 2) {
      sayGerman('Schau dir erst ein paar Bilder an. Dann mache ich dir ein Bilderbuch.');
      return;
    }
    navigation.navigate('KidStory', { language: state.language });
  }

  function openAlbum() {
    if (!state) return;
    navigation.navigate('KidAlbum', { language: state.language });
  }

  if (!state) {
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <KidTopBar
          left={<RoundIconButton icon="home" onPress={() => navigation.goBack()} label="Zurück zum Anfang" size={56} />}
          right={<ParentLock onUnlock={() => navigation.navigate('LanguageParent', { source: state.source })} />}
        />

        <View style={styles.flags}>
          {state.languages.map((code) => (
            <BigEmojiButton
              key={code}
              emoji={LEARNING_LANGUAGES[code].flag}
              color={code === state.language ? kidColors.sun : kidColors.card}
              size={code === state.language ? 96 : 72}
              label={LEARNING_LANGUAGES[code].name}
              onPress={() => handleLanguage(code)}
            />
          ))}
        </View>

        <View style={styles.grid}>
          <BigEmojiButton emoji="👀" color={kidColors.sky} label="Entdecken" onPress={openDiscovery} highlighted={state.ready && state.wordCount < KID_MIN_WORDS} />
          <BigEmojiButton emoji="🎯" color={kidColors.berry} label="Spielen" onPress={openQuiz} highlighted={state.ready && state.wordCount >= KID_MIN_WORDS} />
          <BigEmojiButton emoji="📖" color={kidColors.grape} label="Bilderbuch" onPress={openStory} />
          <BigEmojiButton emoji="⭐" color={kidColors.sun} label="Sticker-Album" onPress={openAlbum} />
        </View>

        {!state.ready ? (
          <View style={styles.parentHint} accessible accessibilityLabel="Ein Erwachsener muss die App einrichten">
            <Text style={styles.parentHintEmoji}>🙋</Text>
            <Text style={styles.parentHintEmoji}>🔒</Text>
          </View>
        ) : null}

        {state.stickers.length > 0 ? (
          <View style={styles.stickers} accessible accessibilityLabel={`${state.stickers.length} Sticker gesammelt`}>
            {state.stickers.slice(0, 12).map((sticker, index) => (
              <Text key={index} style={styles.sticker}>
                {sticker}
              </Text>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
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
  },
  content: {
    padding: spacing.xl,
    gap: spacing.xl,
  },
  flags: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.lg,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.xl,
  },
  parentHint: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
  },
  parentHintEmoji: {
    fontSize: 44,
  },
  stickers: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  sticker: {
    fontSize: 36,
  },
});
