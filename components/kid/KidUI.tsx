// Bausteine für den Kinder-Modus: große, farbige Knöpfe ohne Text, ein
// Eltern-Schloss (3 Sekunden gedrückt halten) und eine Wipp-Animation als
// Rückmeldung. Alles für Kinder gedacht, die noch nicht lesen können.
import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../../theme';
import { sayGerman, tapFeedback } from '../../services/kidLanguageService';

export const kidColors = {
  background: '#FFF8EC',
  sky: '#5BC0F8',
  grass: '#6CCB5F',
  sun: '#FFC93C',
  berry: '#FF6F91',
  grape: '#9B72F2',
  orange: '#FF9F45',
  card: '#FFFFFF',
};

// Lässt ein Element kurz hüpfen, sobald sich `trigger` ändert.
export function useBounce(trigger: unknown): Animated.Value {
  const scale = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    Animated.sequence([
      Animated.spring(scale, { toValue: 1.18, useNativeDriver: true, speed: 40, bounciness: 12 }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 10 }),
    ]).start();
  }, [trigger, scale]);
  return scale;
}

// Lässt ein Element dauerhaft sanft pulsieren (z. B. "hier tippen").
export function usePulse(active: boolean): Animated.Value {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!active) {
      scale.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.08, duration: 600, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [active, scale]);
  return scale;
}

export function BigEmojiButton({
  emoji,
  color,
  onPress,
  size = 140,
  label,
  disabled = false,
  highlighted = false,
  style,
}: {
  emoji: string;
  color: string;
  onPress: () => void;
  size?: number;
  // Nur für VoiceOver - wird nicht angezeigt.
  label: string;
  disabled?: boolean;
  highlighted?: boolean;
  style?: ViewStyle;
}) {
  const pulse = usePulse(highlighted && !disabled);
  return (
    <Animated.View style={[{ transform: [{ scale: pulse }] }, style]}>
      <Pressable
        onPress={() => {
          tapFeedback();
          onPress();
        }}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        style={({ pressed }) => [
          styles.bigButton,
          {
            width: size,
            height: size,
            borderRadius: size / 4,
            backgroundColor: color,
            opacity: disabled ? 0.35 : 1,
            transform: [{ scale: pressed ? 0.94 : 1 }],
          },
        ]}
      >
        <Text style={{ fontSize: size * 0.48 }}>{emoji}</Text>
      </Pressable>
    </Animated.View>
  );
}

// Runder Symbol-Knopf (Zurück, Weiter, Lautsprecher ...).
export function RoundIconButton({
  icon,
  emoji,
  color = kidColors.card,
  iconColor = colors.textPrimary,
  onPress,
  size = 72,
  label,
  disabled = false,
}: {
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  emoji?: string;
  color?: string;
  iconColor?: string;
  onPress: () => void;
  size?: number;
  label: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={() => {
        tapFeedback();
        onPress();
      }}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={spacing.sm}
      style={({ pressed }) => [
        styles.round,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          opacity: disabled ? 0.35 : 1,
          transform: [{ scale: pressed ? 0.92 : 1 }],
        },
      ]}
    >
      {emoji ? (
        <Text style={{ fontSize: size * 0.5 }}>{emoji}</Text>
      ) : icon ? (
        <Ionicons name={icon} size={size * 0.5} color={iconColor} />
      ) : null}
    </Pressable>
  );
}

// Eltern-Schloss: 3 Sekunden gedrückt halten öffnet den Elternbereich.
// Kurzes Tippen erklärt per Stimme, dass das für Erwachsene ist.
export function ParentLock({ onUnlock }: { onUnlock: () => void }) {
  const progress = useRef(new Animated.Value(0)).current;

  function handlePressIn() {
    Animated.timing(progress, { toValue: 1, duration: 3000, useNativeDriver: false }).start();
  }

  function handlePressOut() {
    progress.stopAnimation();
    progress.setValue(0);
  }

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={() => sayGerman('Das ist für Mama und Papa.')}
      onLongPress={() => {
        progress.setValue(0);
        onUnlock();
      }}
      delayLongPress={3000}
      accessibilityRole="button"
      accessibilityLabel="Elternbereich, drei Sekunden gedrückt halten"
      hitSlop={spacing.sm}
      style={styles.lock}
    >
      <Ionicons name="lock-closed" size={22} color={colors.textSecondary} />
      <Animated.View
        style={[
          styles.lockProgress,
          { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) },
        ]}
      />
    </Pressable>
  );
}

export function KidTopBar({ left, right }: { left?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <View style={styles.topBar}>
      <View>{left}</View>
      <View>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bigButton: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  round: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  lock: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  lockProgress: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    height: 4,
    backgroundColor: colors.primary,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
