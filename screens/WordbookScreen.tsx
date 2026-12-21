// Wortbuch: alle gesammelten Wörter einer Lernsprache mit eigenem Foto,
// Umschrift, Bedeutung und Lernstand (Karteikasten-Fach).
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../types/navigation';
import { colors, radius, spacing, typography, MIN_TOUCH_TARGET } from '../theme';
import { InfoCard, ScreenHeader, SpeakButton } from '../components/language/LanguageUI';
import { LEARNING_LANGUAGES } from '../services/languageConfig';
import { speak } from '../services/languageService';
import { deleteVocabulary, listVocabulary, MAX_BOX, VocabularyWithPhoto } from '../db/vocabularyRepository';

type Props = NativeStackScreenProps<RootStackParamList, 'Wordbook'>;

export function WordbookScreen({ route, navigation }: Props) {
  const { language } = route.params;
  const config = LEARNING_LANGUAGES[language];
  const [words, setWords] = useState<VocabularyWithPhoto[] | null>(null);

  const reload = useCallback(() => {
    listVocabulary(language)
      .then(setWords)
      .catch((error) => {
        console.error('Wortbuch konnte nicht geladen werden:', error);
        setWords([]);
      });
  }, [language]);

  useFocusEffect(reload);

  function confirmDelete(word: VocabularyWithPhoto) {
    Alert.alert('Wort entfernen?', `„${word.word}" wird mit seinem Lernstand aus dem Wortbuch gelöscht.`, [
      { text: 'Abbrechen', style: 'cancel' },
      {
        text: 'Entfernen',
        style: 'destructive',
        onPress: async () => {
          await deleteVocabulary(word.id);
          reload();
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <ScreenHeader
          title={`${config.flag} Wortbuch`}
          onBack={() => navigation.goBack()}
          right={words ? <Text style={styles.count}>{words.length}</Text> : null}
        />
      </View>
      {words === null ? (
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      ) : words.length === 0 ? (
        <View style={styles.header}>
          <InfoCard text="Noch keine Wörter. Sammle welche über „Fotos entdecken“." />
        </View>
      ) : (
        <FlatList
          data={words}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.row}>
              {item.photoUri ? (
                <Image source={{ uri: item.photoUri }} style={styles.thumb} contentFit="cover" />
              ) : (
                <View style={[styles.thumb, styles.thumbEmpty]} />
              )}
              <View style={styles.rowText}>
                <Text style={styles.word}>{item.word}</Text>
                {item.transliteration ? <Text style={styles.translit}>{item.transliteration}</Text> : null}
                {item.meaningDe ? <Text style={styles.meaning}>{item.meaningDe}</Text> : null}
                <View style={styles.boxRow} accessible accessibilityLabel={`Lernstand ${item.box} von ${MAX_BOX}`}>
                  {Array.from({ length: MAX_BOX }, (_, index) => (
                    <View key={index} style={[styles.boxDot, index < item.box && styles.boxDotFilled]} />
                  ))}
                </View>
              </View>
              <SpeakButton onPress={() => speak(item.word, language)} />
              <Pressable
                onPress={() => confirmDelete(item)}
                accessibilityRole="button"
                accessibilityLabel={`${item.word} entfernen`}
                hitSlop={spacing.xs}
                style={styles.deleteButton}
              >
                <Ionicons name="trash-outline" size={20} color={colors.textSecondary} />
              </Pressable>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    padding: spacing.xl,
    paddingBottom: spacing.md,
  },
  count: {
    ...typography.button,
    color: colors.textSecondary,
  },
  loader: {
    marginTop: spacing.xxl,
  },
  list: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: radius.sm,
  },
  thumbEmpty: {
    backgroundColor: colors.border,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  word: {
    ...typography.body,
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  translit: {
    ...typography.caption,
    fontStyle: 'italic',
    color: colors.textSecondary,
  },
  meaning: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  boxRow: {
    flexDirection: 'row',
    gap: 3,
    marginTop: 2,
  },
  boxDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  boxDotFilled: {
    backgroundColor: colors.success,
  },
  deleteButton: {
    width: MIN_TOUCH_TARGET - 8,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
