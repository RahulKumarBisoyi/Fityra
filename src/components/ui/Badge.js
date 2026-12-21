/**
 * Fityra UI Component — Badge
 * Tag / status chip for categories, difficulty levels, and metrics.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import spacing from '../../theme/spacing';
import borderRadius from '../../theme/borderRadius';

export function Badge({
  label,
  variant = 'primary', // 'primary' | 'secondary' | 'coral' | 'warning' | 'muted'
  size = 'md',          // 'sm' | 'md'
  style,
  textStyle,
}) {
  return (
    <View style={[styles.base, styles[`variant_${variant}`], styles[`size_${size}`], style]}>
      <Text style={[styles.text, styles[`text_${variant}`], styles[`textSize_${size}`], textStyle]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
  },
  size_sm: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  size_md: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  variant_primary: {
    backgroundColor: colors.primaryMuted,
  },
  variant_secondary: {
    backgroundColor: colors.secondaryMuted,
  },
  variant_coral: {
    backgroundColor: colors.muscleHighlightMuted,
  },
  variant_warning: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
  },
  variant_muted: {
    backgroundColor: 'rgba(148, 163, 184, 0.12)',
  },
  text: {
    fontWeight: typography.weights.semibold,
  },
  textSize_sm: {
    fontSize: typography.sizes.caption - 1,
  },
  textSize_md: {
    fontSize: typography.sizes.caption,
  },
  text_primary: {
    color: colors.primaryDark,
  },
  text_secondary: {
    color: colors.secondaryDark || colors.secondary,
  },
  text_coral: {
    color: colors.muscleHighlight,
  },
  text_warning: {
    color: colors.warning,
  },
  text_muted: {
    color: colors.textSecondary,
  },
});

export default Badge;
