/**
 * Fityra UI Component — Button
 * Android-friendly button with native ripple, loading, and disabled states.
 */

import React from 'react';
import { StyleSheet, Text, Pressable, ActivityIndicator, View } from 'react-native';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import spacing from '../../theme/spacing';
import borderRadius from '../../theme/borderRadius';

export function Button({
  title,
  onPress,
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size = 'md',          // 'sm' | 'md' | 'lg'
  disabled = false,
  loading = false,
  icon = null,
  style,
  textStyle,
}) {
  const getContainerStyle = ({ pressed }) => {
    const list = [styles.base, styles[`size_${size}`]];

    if (variant === 'primary') list.push(styles.variant_primary);
    else if (variant === 'secondary') list.push(styles.variant_secondary);
    else if (variant === 'outline') list.push(styles.variant_outline);
    else if (variant === 'ghost') list.push(styles.variant_ghost);
    else if (variant === 'danger') list.push(styles.variant_danger);

    if (disabled || loading) list.push(styles.disabled);
    if (pressed && !disabled && !loading) list.push(styles.pressed);
    if (style) list.push(style);

    return list;
  };

  const getTextStyle = () => {
    const list = [styles.textBase, styles[`textSize_${size}`]];

    if (variant === 'primary') list.push(styles.textPrimary);
    else if (variant === 'secondary') list.push(styles.textSecondary);
    else if (variant === 'outline') list.push(styles.textOutline);
    else if (variant === 'ghost') list.push(styles.textGhost);
    else if (variant === 'danger') list.push(styles.textDanger);

    if (disabled) list.push(styles.textDisabled);
    if (textStyle) list.push(textStyle);

    return list;
  };

  return (
    <Pressable
      onPress={disabled || loading ? null : onPress}
      style={getContainerStyle}
      android_ripple={
        disabled || loading
          ? null
          : {
              color: variant === 'primary' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.06)',
              borderless: false,
            }
      }
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? colors.textInverted : colors.textPrimary}
        />
      ) : (
        <View style={styles.contentRow}>
          {icon ? <View style={styles.iconContainer}>{icon}</View> : null}
          <Text style={getTextStyle()}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginRight: spacing.sm,
  },
  size_sm: {
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    minHeight: 36,
  },
  size_md: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    minHeight: 48,
  },
  size_lg: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xxl,
    minHeight: 56,
  },
  variant_primary: {
    backgroundColor: colors.primary,
  },
  variant_secondary: {
    backgroundColor: colors.primaryMuted,
  },
  variant_outline: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
  },
  variant_ghost: {
    backgroundColor: 'transparent',
  },
  variant_danger: {
    backgroundColor: colors.error,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  disabled: {
    opacity: 0.45,
  },
  textBase: {
    fontWeight: typography.weights.semibold,
    textAlign: 'center',
  },
  textSize_sm: {
    fontSize: typography.sizes.bodySm,
  },
  textSize_md: {
    fontSize: typography.sizes.body,
  },
  textSize_lg: {
    fontSize: typography.sizes.bodyLg,
  },
  textPrimary: {
    color: colors.textInverted,
  },
  textSecondary: {
    color: colors.primaryDark,
  },
  textOutline: {
    color: colors.textPrimary,
  },
  textGhost: {
    color: colors.textSecondary,
  },
  textDanger: {
    color: colors.textInverted,
  },
  textDisabled: {
    color: colors.textMuted,
  },
});

export default Button;
