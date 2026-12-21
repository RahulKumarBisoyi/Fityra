/**
 * Fityra UI Component — Card
 * Clean surface container with subtle border and elevation.
 */

import React from 'react';
import { StyleSheet, View, Pressable } from 'react-native';
import colors from '../../theme/colors';
import spacing from '../../theme/spacing';
import borderRadius from '../../theme/borderRadius';
import shadows from '../../theme/shadows';

export function Card({
  children,
  variant = 'standard', // 'standard' | 'elevated' | 'outlined'
  padding = 'lg',       // 'sm' | 'md' | 'lg' | 'none'
  onPress,
  style,
}) {
  const containerStyles = [
    styles.base,
    styles[`variant_${variant}`],
    styles[`padding_${padding}`],
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          ...containerStyles,
          pressed && styles.pressed,
        ]}
        android_ripple={{ color: 'rgba(0, 0, 0, 0.04)' }}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={containerStyles}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    overflow: 'hidden',
  },
  variant_standard: {
    backgroundColor: colors.card,
    ...shadows.sm,
  },
  variant_elevated: {
    backgroundColor: colors.cardElevated,
    ...shadows.md,
  },
  variant_outlined: {
    backgroundColor: 'transparent',
    borderColor: colors.cardBorder,
  },
  padding_none: {
    padding: 0,
  },
  padding_sm: {
    padding: spacing.sm,
  },
  padding_md: {
    padding: spacing.md,
  },
  padding_lg: {
    padding: spacing.lg,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.995 }],
  },
});

export default Card;
