// Elternbereich des Sprachmodus (hinter dem Eltern-Schloss im Kinder-Modus):
// Kinder-Modus einstellen (freigegebene Sprachen, Fotos), Sprachpakete laden
// und die Erwachsenen-Ansichten (Entdecken, Wiederholen, Geschichten,
// Wortbuch) öffnen.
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
import { getKidLanguages, getKidPhotoSource, saveKidLanguages, saveKidPhotoSource } from '../db/kidRepository';
import { PhotoSource } from '../types/PhotoSource';

const KID_SOURCE_OPTIONS: { label: string; source: PhotoSource }[] = [
  { label: 'Letzte Fotos', source: { type: 'recent' } },
  { label: 'Letztes Jahr', source: { type: 'lastYear' } },
];

type Props = NativeStackScreenProps<RootStackParamList, 'LanguageParent'>;

interface Stats {
  total: number;
  due: number;
  mastered: number;
  streak: number;
  practicedToday: boolean;
}

export function LanguageParentScreen({ route, navigation }: Props) {
  const routeSource = route.params?.source ?? null;
  const [kidSource, setKidSource] = useState<PhotoSource>({ type: 'recent' });
  const [kidLanguages, setKidLanguages] = useState<LanguageCode[]>(['en']);
  const source = routeSource ?? kidSource;
  const [language, setLanguage] = useState<LanguageCode | null>(null);
  const [readiness, setReadiness] = useState<LanguageReadiness | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);

  useEffect(() => {
    Promise.all([getKidLanguages(), getKidPhotoSource()])
      .then(([languages, photos]) => {
        setKidLanguages(languages);
        setKidSource(photos);
      })
      .catch((error) => console.error('Kinder-Einstellungen konnten nicht geladen werden:', error));
  }, []);

  async function toggleKidLanguage(code: LanguageCode) {
    const next = kidLanguages.includes(code) ? kidLanguages.filter((entry) => entry !== code) : [...kidLanguages, code];
    if (next.length === 0) return;
    setKidLanguages(next);
    await saveKidLanguages(next);
  }

  async function chooseKidSource(next: PhotoSource) {
    setKidSource(next);
    await saveKidPhotoSource(next);
  }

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
          title="Elternbereich"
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

        <Text style={styles.sectionTitle}>Kinder-Modus</Text>
        <Text style={styles.intro}>Welche Sprachen darf dein Kind wählen?</Text>
        <View style={styles.chipRow}>
          {LANGUAGE_ORDER.map((code) => {
            const active = kidLanguages.includes(code);
            return (
              <Pressable
                key={code}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => toggleKidLanguage(code)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: active }}
                accessibilityLabel={LEARNING_LANGUAGES[code].name}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {active ? '✓ ' : ''}
                  {LEARNING_LANGUAGES[code].flag} {LEARNING_LANGUAGES[code].name}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.intro}>Aus welchen Fotos lernt dein Kind?</Text>
        <View style={styles.chipRow}>
          {KID_SOURCE_OPTIONS.map((option) => {
            const active = kidSource.type === option.source.type;
            return (
              <Pressable
                key={option.source.type}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => chooseKidSource(option.source)}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                accessibilityLabel={option.label}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{option.label}</Text>
              </Pressable>
            );
          })}
          {routeSource && routeSource.type !== 'recent' && routeSource.type !== 'lastYear' ? (
            <Pressable
              style={[styles.chip, kidSource.type === routeSource.type && styles.chipActive]}
              onPress={() => chooseKidSource(routeSource)}
              accessibilityRole="radio"
              accessibilityLabel="Aktuelle Auswahl übernehmen"
            >
              <Text style={[styles.chipText, kidSource.type === routeSource.type && styles.chipTextActive]}>
                {routeSource.type === 'album' ? `Album: ${routeSource.albumTitle}` : 'Aktuelle Auswahl'}
              </Text>
            </Pressable>
          ) : null}
        </View>
        <Text style={styles.hint}>Sprachpakete müssen für jede freigegebene Sprache geladen sein - dafür oben kurz die Sprache wechseln.</Text>

        <Text style={styles.sectionTitle}>Für Erwachsene</Text>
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
  sectionTitle: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    ...typography.button,
    fontSize: 15,
    color: colors.textPrimary,
  },
  chipTextActive: {
    color: colors.textOnPrimary,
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
