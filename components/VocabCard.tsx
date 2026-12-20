// Zeigt einen Vokabel-Eintrag an: das Wort in der Hauptsprache mit
// Beispielsatz, darunter je Ziel-Sprache die Übersetzung mit eigenem
// Beispielsatz. Wird sowohl beim Antippen eines Markers im Vokabel-Lernspiel
// als auch (optional) als Auflösung im Abschluss-Quiz verwendet.
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';
import { languageLabel, LanguageCode, ttsLocale, VocabEntry } from '../types/vocab';
import { colors, spacing, typography } from '../theme';

interface VocabCardProps {
  entry: VocabEntry;
  homeLanguage: LanguageCode;
  targetLanguages: LanguageCode[];
}

function speak(word: string, language: LanguageCode) {
  // Vorherige Ausgabe abbrechen, damit sich bei schnellem Antippen
  // mehrerer Wörter nichts überlappt.
  Speech.stop();
  Speech.speak(word, { language: ttsLocale(language) });
}

export function VocabCard({ entry, homeLanguage, targetLanguages }: VocabCardProps) {
  const home = entry.translations[homeLanguage];

  return (
    <View style={styles.container}>
      <View style={styles.homeBlock}>
        <Text style={styles.homeWord}>{home.word}</Text>
        <Text style={styles.example}>{home.example}</Text>
      </View>

      {targetLanguages.map((language) => {
        const translation = entry.translations[language];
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
            <Text style={styles.example}>{translation.example}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  homeBlock: {
    gap: spacing.xs / 2,
  },
  homeWord: {
    ...typography.title,
    fontSize: 26,
    color: colors.textPrimary,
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
    fontSize: 20,
    fontWeight: '800',
    color: colors.primary,
  },
  example: {
    ...typography.body,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
});
