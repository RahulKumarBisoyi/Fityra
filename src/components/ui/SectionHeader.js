/**
 * Fityra UI Component — SectionHeader
 * Consistent section titles with optional action or subtitle.
 */

import React from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import spacing from '../../theme/spacing';

export function SectionHeader({
  title,
  subtitle = null,
  actionLabel = null,
  onAction = null,
  style,
}) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.titleColumn}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          hitSlop={8}
          style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },
  titleColumn: {
    flex: 1,
  },
  title: {
    fontSize: typography.sizes.subhead,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  actionButton: {
    paddingVertical: spacing.xxs,
    paddingHorizontal: spacing.xs,
  },
  actionPressed: {
    opacity: 0.7,
  },
  actionText: {
    fontSize: typography.sizes.bodySm,
    color: colors.primaryDark,
    fontWeight: typography.weights.semibold,
  },
});

export default SectionHeader;
