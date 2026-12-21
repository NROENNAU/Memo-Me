// Zeigt einen Vokabel-Eintrag an: das Wort in der Hauptsprache mit
// Beispielsatz, darunter je Ziel-Sprache die Übersetzung mit demselben
// Beispielsatz in dieser Sprache. Jeder Eintrag hat mehrere Beispielsätze -
// beim Öffnen wird zufällig einer gewählt, weitere lassen sich durchblättern.
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';
import { languageLabel, LanguageCode, ttsLocale, VocabEntry } from '../types/vocab';
import { colors, spacing, typography } from '../theme';

interface VocabCardProps {
  entry: VocabEntry;
  homeLanguage: LanguageCode;
  targetLanguages: LanguageCode[];
  // Wahre Sätze über das konkrete Foto ("Der Himmel ist blau.") - werden
  // zuerst gezeigt, vor den allgemeinen Beispielsätzen.
  photoSentences?: Record<LanguageCode, string>[];
}

export function speak(text: string, language: LanguageCode) {
  // Vorherige Ausgabe abbrechen, damit sich bei schnellem Antippen nichts
  // überlappt.
  Speech.stop();
  Speech.speak(text, { language: ttsLocale(language) });
}

function randomIndex(length: number): number {
  return Math.floor(Math.random() * length);
}

export function VocabCard({ entry, homeLanguage, targetLanguages, photoSentences = [] }: VocabCardProps) {
  const photoCount = photoSentences.length;
  function examplesIn(language: LanguageCode): string[] {
    return [...photoSentences.map((sentence) => sentence[language]), ...entry.translations[language].examples];
  }
  const home = { word: entry.translations[homeLanguage].word, examples: examplesIn(homeLanguage) };
  const exampleCount = home.examples.length;
  // Satz über das Foto zuerst, sonst ein zufälliger Beispielsatz. Der
  // Aufrufer setzt key={entry.key}, damit die Karte beim Wechsel der Vokabel
  // neu startet.
  const [exampleIndex, setExampleIndex] = useState(() =>
    photoCount > 0 ? 0 : randomIndex(exampleCount)
  );
  const isPhotoSentence = exampleIndex < photoCount;

  function showNextExample() {
    setExampleIndex((index) => (index + 1) % exampleCount);
  }

  return (
    <View style={styles.container}>
      <View style={styles.homeBlock}>
        <View style={styles.homeHeader}>
          <Text style={styles.homeWord}>{home.word}</Text>
          {exampleCount > 1 && (
            <Pressable
              style={styles.nextExampleButton}
              onPress={showNextExample}
              accessibilityRole="button"
              accessibilityLabel="Anderen Beispielsatz zeigen"
              hitSlop={spacing.sm}
            >
              <Ionicons name="shuffle" size={14} color={colors.primary} />
              <Text style={styles.nextExampleText}>Anderer Satz</Text>
            </Pressable>
          )}
        </View>
        {isPhotoSentence && <Text style={styles.photoLabel}>Auf deinem Foto</Text>}
        <Text style={styles.example}>{home.examples[exampleIndex]}</Text>
      </View>

      {targetLanguages.map((language) => {
        const translation = entry.translations[language];
        const example = examplesIn(language)[exampleIndex];
        return (
          <View key={language} style={styles.targetBlock}>
            <View style={styles.targetHeader}>
              <Text style={styles.targetLanguageLabel}>{languageLabel(language)}</Text>
              <Text style={styles.targetWord}>{translation.word}</Text>
              <Pressable
                style={styles.speakButton}
                onPress={() => speak(translation.word, language)}
                accessibilityRole="button"
                accessibilityLabel={`${translation.word} auf ${languageLabel(language)} aussprechen`}
                hitSlop={spacing.sm}
              >
                <Ionicons name="volume-high-outline" size={18} color={colors.primary} />
              </Pressable>
            </View>
            <Pressable
              onPress={() => speak(example, language)}
              accessibilityRole="button"
              accessibilityLabel={`Beispielsatz auf ${languageLabel(language)} vorlesen`}
            >
              <Text style={styles.example}>{example}</Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  homeBlock: {
    gap: spacing.xs / 2,
  },
  homeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  homeWord: {
    ...typography.title,
    fontSize: 22,
    color: colors.textPrimary,
  },
  nextExampleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs / 2,
  },
  nextExampleText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  targetBlock: {
    gap: spacing.xs / 2,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  targetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  speakButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetLanguageLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  targetWord: {
    ...typography.heading,
    fontSize: 19,
    fontWeight: '800',
    color: colors.primary,
  },
  photoLabel: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  example: {
    ...typography.body,
    fontSize: 15,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
});
