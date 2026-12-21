// Kinder-Modus, Sticker-Album: oben die verdienten Sticker, darunter alle
// gesammelten Wörter als Foto mit Bildsymbol. Antippen spricht das Wort.
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import { RootStackParamList } from '../../types/navigation';
import { radius, spacing } from '../../theme';
import { KidTopBar, kidColors, RoundIconButton, useBounce } from '../../components/kid/KidUI';
import { emojiForWord } from '../../services/kidEmoji';
import { sayGerman, sayWord, stopSpeaking, tapFeedback } from '../../services/kidLanguageService';
import { listVocabulary, VocabularyWithPhoto } from '../../db/vocabularyRepository';
import { listStickers } from '../../db/kidRepository';

type Props = NativeStackScreenProps<RootStackParamList, 'KidAlbum'>;

interface AlbumWord {
  vocab: VocabularyWithPhoto;
  emoji: string;
}

export function KidAlbumScreen({ route, navigation }: Props) {
  const { language } = route.params;
  const [words, setWords] = useState<AlbumWord[] | null>(null);
  const [stickers, setStickers] = useState<string[]>([]);

  useEffect(() => {
    Promise.all([listVocabulary(language), listStickers()])
      .then(([vocabulary, earned]) => {
        const kidWords = vocabulary
          .map((vocab) => ({ vocab, emoji: emojiForWord(vocab.wordEn) }))
          .filter((entry): entry is AlbumWord => entry.emoji !== null);
        setWords(kidWords);
        setStickers(earned);
        sayGerman(kidWords.length > 0 ? 'Das hast du alles gesammelt! Tipp drauf.' : 'Hier ist noch nichts. Schau dir erst ein paar Bilder an!');
      })
      .catch((error) => {
        console.error('Album konnte nicht geladen werden:', error);
        setWords([]);
      });
    return () => stopSpeaking();
  }, [language]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <KidTopBar left={<RoundIconButton icon="arrow-back" onPress={() => navigation.goBack()} label="Zurück" />} />
        {stickers.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stickers}>
            {stickers.map((sticker, index) => (
              <Text key={index} style={styles.sticker} accessibilityLabel="Sticker">
                {sticker}
              </Text>
            ))}
          </ScrollView>
        ) : null}
      </View>

      {words === null ? (
        <ActivityIndicator size="large" style={styles.loader} />
      ) : (
        <FlatList
          data={words}
          numColumns={3}
          keyExtractor={(item) => String(item.vocab.id)}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
          renderItem={({ item }) => <AlbumTile item={item} onPress={() => sayWord(item.vocab.word, language, { twice: true })} />}
        />
      )}
    </SafeAreaView>
  );
}

function AlbumTile({ item, onPress }: { item: AlbumWord; onPress: () => void }) {
  const [taps, setTaps] = useState(0);
  const bounce = useBounce(taps);
  return (
    <Animated.View style={[styles.tileWrap, { transform: [{ scale: bounce }] }]}>
      <Pressable
        style={styles.tile}
        onPress={() => {
          tapFeedback();
          setTaps((value) => value + 1);
          onPress();
        }}
        accessibilityRole="button"
        accessibilityLabel={item.vocab.word}
      >
        {item.vocab.photoUri ? <Image source={{ uri: item.vocab.photoUri }} style={styles.tilePhoto} contentFit="cover" /> : null}
        <View style={styles.badge}>
          <Text style={styles.badgeEmoji}>{item.emoji}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: kidColors.background,
  },
  header: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  stickers: {
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  sticker: {
    fontSize: 44,
  },
  loader: {
    marginTop: spacing.xxl,
  },
  grid: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  row: {
    gap: spacing.md,
  },
  tileWrap: {
    flex: 1 / 3,
    aspectRatio: 1,
  },
  tile: {
    flex: 1,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: '#E8E2D6',
  },
  tilePhoto: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
  },
  badgeEmoji: {
    fontSize: 26,
  },
});
