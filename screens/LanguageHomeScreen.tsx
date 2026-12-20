// Startseite des Sprachmodus: Lernsprache wählen, Lernstand und Serie sehen,
// fehlende Sprachpakete laden und in Entdecken, Wiederholen, Geschichten und
// Wortbuch einsteigen.
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../types/navigation';
import { colors, radius, spacing, typography, MIN_TOUCH_TARGET } from '../theme';
import { InfoCard, PrimaryButton, ScreenHeader } from '../components/language/LanguageUI';
import { LANGUAGE_ORDER, LanguageCode, LEARNING_LANGUAGES, NATIVE_LANGUAGE, SOURCE_LANGUAGE } from '../services/languageConfig';
import {
  checkReadiness,
  describeModelAvailability,
  LanguageReadiness,
  translationsReady,
} from '../services/languageService';
import { downloadLanguages } from '../modules/language-ai/src';
import {
  countVocabulary,
  getLearningLanguage,
  getLearningStreak,
  saveLearningLanguage,
} from '../db/vocabularyRepository';
import { MIN_WORDS_FOR_QUIZ } from '../services/vocabQuizService';

type Props = NativeStackScreenProps<RootStackParamList, 'LanguageHome'>;

interface Stats {
  total: number;
  due: number;
  mastered: number;
  streak: number;
  practicedToday: boolean;
}

export function LanguageHomeScreen({ route, navigation }: Props) {
  const { source } = route.params;
  const [language, setLanguage] = useState<LanguageCode | null>(null);
  const [readiness, setReadiness] = useState<LanguageReadiness | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);

  useEffect(() => {
    getLearningLanguage()
      .then((saved) => setLanguage(saved ?? 'en'))
      .catch(() => setLanguage('en'));
  }, []);

  const refresh = useCallback(async (current: LanguageCode) => {
    const [ready, counts, streak] = await Promise.all([
      checkReadiness(current),
      countVocabulary(current),
      getLearningStreak(),
    ]);
    setReadiness(ready);
    setStats({ ...counts, streak: streak.days, practicedToday: streak.practicedToday });
  }, []);

  // Bei jeder Rückkehr auf diesen Screen Lernstand neu laden.
  useFocusEffect(
    useCallback(() => {
      if (language) {
        refresh(language).catch((error) => console.error('Lernstand konnte nicht geladen werden:', error));
      }
    }, [language, refresh])
  );

  async function handleSelectLanguage(code: LanguageCode) {
    setLanguage(code);
    setReadiness(null);
    setStats(null);
    setDownloadFailed(false);
    await saveLearningLanguage(code);
  }

  async function handleDownload() {
    if (!language || !readiness) return;
    setIsDownloading(true);
    setDownloadFailed(false);
    try {
      let ok = true;
      if (readiness.toGerman === 'supported') {
        ok = (await downloadLanguages(SOURCE_LANGUAGE, NATIVE_LANGUAGE)) && ok;
      }
      if (readiness.toTarget === 'supported') {
        ok = (await downloadLanguages(SOURCE_LANGUAGE, language)) && ok;
      }
      if (!ok) setDownloadFailed(true);
      await refresh(language);
    } finally {
      setIsDownloading(false);
    }
  }

  const config = language ? LEARNING_LANGUAGES[language] : null;
  const ready = readiness ? translationsReady(readiness) : false;
  const translationImpossible =
    readiness !== null &&
    [readiness.toGerman, readiness.toTarget].some((status) => status === 'unsupported' || status === 'unavailable');
  const modelHint = readiness ? describeModelAvailability(readiness.model) : null;
  const modelReady = readiness?.model === 'available';
  const canQuiz = (stats?.total ?? 0) >= MIN_WORDS_FOR_QUIZ;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader
          title="Sprachen lernen"
          onBack={() => navigation.goBack()}
          right={
            language ? (
              <Pressable
                onPress={() => navigation.navigate('Wordbook', { language })}
                accessibilityRole="button"
                accessibilityLabel="Wortbuch öffnen"
                hitSlop={spacing.sm}
              >
                <Ionicons name="book-outline" size={24} color={colors.textPrimary} />
              </Pressable>
            ) : null
          }
        />

        <Text style={styles.intro}>
          Lerne Wörter aus deinen eigenen Fotos. Erkennung, Übersetzung und KI laufen komplett auf deinem iPhone.
        </Text>

        <View style={styles.segmentRow}>
          {LANGUAGE_ORDER.map((code) => {
            const option = LEARNING_LANGUAGES[code];
            const selected = code === language;
            return (
              <Pressable
                key={code}
                style={[styles.segment, selected && styles.segmentActive]}
                onPress={() => handleSelectLanguage(code)}
                accessibilityRole="button"
                accessibilityLabel={option.name}
                accessibilityState={{ selected }}
              >
                <Text style={[styles.segmentText, selected && styles.segmentTextActive]}>
                  {option.flag} {option.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {!readiness || !stats || !config ? (
          <ActivityIndicator color={colors.primary} style={styles.loader} />
        ) : (
          <>
            <View style={styles.statsRow}>
              <StatTile icon="flame" value={stats.streak} label={stats.streak === 1 ? 'Tag Serie' : 'Tage Serie'} highlight={stats.practicedToday} />
              <StatTile icon="albums-outline" value={stats.total} label="Wörter" />
              <StatTile icon="alarm-outline" value={stats.due} label="fällig" />
            </View>

            {translationImpossible ? (
              <InfoCard
                tone="warning"
                text={`Die Übersetzung Englisch → ${config.name} bzw. Deutsch ist auf diesem Gerät nicht verfügbar (iOS 26.4 oder neuer nötig).`}
              />
            ) : !ready ? (
              <InfoCard
                tone="warning"
                text={`Einmalig nötig: Sprachpakete (Englisch, Deutsch${language !== 'en' ? `, ${config.name}` : ''}) auf dein iPhone laden. Danach funktioniert alles offline.`}
              >
                <PrimaryButton title="Sprachpakete laden" icon="download-outline" onPress={handleDownload} loading={isDownloading} />
                {downloadFailed ? (
                  <Text style={styles.hint}>
                    Hat nicht geklappt? Du kannst die Sprachen auch unter Einstellungen → Apps → Übersetzen → Geladene Sprachen herunterladen.
                  </Text>
                ) : null}
              </InfoCard>
            ) : null}

            {modelHint ? <InfoCard text={modelHint} /> : null}

            <ActionCard
              icon="images-outline"
              title="Fotos entdecken"
              subtitle="Antippen, hören, sammeln - Wörter direkt auf deinen Fotos"
              disabled={!ready}
              onPress={() => navigation.navigate('WordDiscovery', { source, language: config.code })}
            />
            <ActionCard
              icon="repeat-outline"
              title={stats.due > 0 ? `Wiederholen (${stats.due})` : 'Wiederholen'}
              subtitle={
                canQuiz
                  ? stats.due > 0
                    ? 'Fällige Wörter im Karteikasten üben'
                    : 'Heute alles geschafft - Extra-Runde möglich'
                  : `Sammle mindestens ${MIN_WORDS_FOR_QUIZ} Wörter, dann geht's los`
              }
              disabled={!canQuiz}
              onPress={() => navigation.navigate('VocabQuiz', { language: config.code, extraRound: stats.due === 0 })}
            />
            <ActionCard
              icon="sparkles-outline"
              title="Geschichte aus meinen Fotos"
              subtitle={
                modelReady
                  ? 'Die KI erzählt eine kurze Geschichte mit deinen Wörtern'
                  : 'Braucht Apple Intelligence'
              }
              disabled={!ready || !modelReady || stats.total < 2}
              onPress={() => navigation.navigate('Story', { language: config.code })}
            />
            <ActionCard
              icon="book-outline"
              title="Wortbuch"
              subtitle={stats.mastered > 0 ? `${stats.mastered} Wörter sitzen schon sicher` : 'Alle gesammelten Wörter'}
              disabled={stats.total === 0}
              onPress={() => navigation.navigate('Wordbook', { language: config.code })}
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatTile({
  icon,
  value,
  label,
  highlight = false,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  value: number;
  label: string;
  highlight?: boolean;
}) {
  return (
    <View style={styles.statTile} accessible accessibilityLabel={`${value} ${label}`}>
      <Ionicons name={icon} size={20} color={highlight ? colors.favorite : colors.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ActionCard({
  icon,
  title,
  subtitle,
  disabled,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  subtitle: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={[styles.actionCard, disabled && styles.actionCardDisabled]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      accessibilityState={{ disabled }}
    >
      <View style={styles.actionIcon}>
        <Ionicons name={icon} size={24} color={colors.primary} />
      </View>
      <View style={styles.actionText}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionSubtitle}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
    </Pressable>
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
  loader: {
    marginTop: spacing.xxl,
  },
  segmentRow: {
    flexDirection: 'row',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xs / 2,
    gap: spacing.xs,
  },
  segment: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  segmentActive: {
    backgroundColor: colors.primary,
  },
  segmentText: {
    ...typography.button,
    fontSize: 15,
    color: colors.textPrimary,
  },
  segmentTextActive: {
    color: colors.textOnPrimary,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statTile: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    gap: 2,
  },
  statValue: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  hint: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  actionCardDisabled: {
    opacity: 0.45,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  actionText: {
    flex: 1,
    gap: 2,
  },
  actionTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  actionSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
