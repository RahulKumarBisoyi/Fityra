/**
 * Fityra UI Component — EmptyState
 * Honest, clear empty state indicators for screens awaiting real user records.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import spacing from '../../theme/spacing';
import borderRadius from '../../theme/borderRadius';
import Button from './Button';

export function EmptyState({
  title,
  description,
  icon = null,
  actionLabel = null,
  onAction = null,
  style,
}) {
  return (
    <View style={[styles.container, style]}>
      {icon ? <View style={styles.iconWrapper}>{icon}</View> : null}
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {actionLabel && onAction ? (
        <View style={styles.actionWrapper}>
          <Button
            title={actionLabel}
            onPress={onAction}
            variant="outline"
            size="sm"
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.xl,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(18, 26, 41, 0.5)',
  },
  iconWrapper: {
    marginBottom: spacing.md,
    opacity: 0.85,
  },
  title: {
    fontSize: typography.sizes.bodyLg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  description: {
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: typography.lineHeights.bodySm,
    maxWidth: 280,
  },
  actionWrapper: {
    marginTop: spacing.lg,
  },
});

export default EmptyState;
