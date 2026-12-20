// Kleine, wiederverwendbare Bausteine für die Screens des Sprachmodus.
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, MIN_TOUCH_TARGET } from '../../theme';

export function ScreenHeader({ title, onBack, right }: { title: string; onBack: () => void; right?: React.ReactNode }) {
  return (
    <View style={styles.header}>
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Zurück" hitSlop={spacing.sm}>
        <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
      </Pressable>
      <Text style={styles.headerTitle} accessibilityRole="header" numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.headerRight}>{right}</View>
    </View>
  );
}

export function SpeakButton({
  onPress,
  slow = false,
  size = 22,
  label,
}: {
  onPress: () => void;
  slow?: boolean;
  size?: number;
  label?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={styles.speakButton}
      accessibilityRole="button"
      accessibilityLabel={label ?? (slow ? 'Langsam vorlesen' : 'Vorlesen')}
      hitSlop={spacing.xs}
    >
      <Ionicons name={slow ? 'timer-outline' : 'volume-high'} size={size} color={colors.primary} />
    </Pressable>
  );
}

export function PrimaryButton({
  title,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  icon,
  style,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary';
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  style?: ViewStyle;
}) {
  const isPrimary = variant === 'primary';
  const textColor = isPrimary ? colors.textOnPrimary : colors.primary;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        isPrimary ? styles.buttonPrimary : styles.buttonSecondary,
        (disabled || loading) && styles.buttonDisabled,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading }}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={styles.buttonContent}>
          {icon ? <Ionicons name={icon} size={20} color={textColor} /> : null}
          <Text style={[styles.buttonText, { color: textColor }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function InfoCard({
  text,
  tone = 'info',
  children,
}: {
  text: string;
  tone?: 'info' | 'warning';
  children?: React.ReactNode;
}) {
  return (
    <View style={[styles.infoCard, tone === 'warning' && styles.infoCardWarning]}>
      <Ionicons
        name={tone === 'warning' ? 'alert-circle-outline' : 'information-circle-outline'}
        size={20}
        color={tone === 'warning' ? colors.favorite : colors.primary}
      />
      <View style={styles.infoBody}>
        <Text style={styles.infoText}>{text}</Text>
        {children}
      </View>
    </View>
  );
}

export const languageStyles = StyleSheet.create({
  bigWord: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  transliteration: {
    ...typography.body,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  meaning: {
    ...typography.body,
    color: colors.textPrimary,
  },
});

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerTitle: {
    ...typography.title,
    fontSize: 24,
    color: colors.textPrimary,
    flex: 1,
    textAlign: 'center',
  },
  headerRight: {
    minWidth: 24,
    alignItems: 'flex-end',
  },
  speakButton: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: MIN_TOUCH_TARGET / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  button: {
    minHeight: MIN_TOUCH_TARGET + 4,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  buttonPrimary: {
    backgroundColor: colors.primary,
  },
  buttonSecondary: {
    backgroundColor: colors.primarySoft,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  buttonText: {
    ...typography.button,
  },
  infoCard: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  infoCardWarning: {
    backgroundColor: '#FFF6E5',
  },
  infoBody: {
    flex: 1,
    gap: spacing.sm,
  },
  infoText: {
    ...typography.caption,
    color: colors.textPrimary,
  },
});
