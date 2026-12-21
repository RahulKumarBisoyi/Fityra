/**
 * Fityra UI Component — StatTile
 * High-readability metric display tile with label, value, unit, and accent.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import spacing from '../../theme/spacing';
import borderRadius from '../../theme/borderRadius';

export function StatTile({
  label,
  value,
  unit = '',
  subtitle = null,
  accentColor = colors.primary,
  icon = null,
  style,
}) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.headerRow}>
        <Text style={styles.label}>{label}</Text>
        {icon ? <View style={styles.iconContainer}>{icon}</View> : null}
      </View>
      <View style={styles.valueRow}>
        <Text style={[styles.value, { color: accentColor }]}>{value}</Text>
        {unit ? <Text style={styles.unit}>{unit}</Text> : null}
      </View>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  label: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  iconContainer: {
    opacity: 0.8,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  value: {
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
  },
  unit: {
    fontSize: typography.sizes.caption,
    color: colors.textMuted,
    marginLeft: spacing.xs,
    fontWeight: typography.weights.medium,
  },
  subtitle: {
    fontSize: typography.sizes.caption - 1,
    color: colors.textMuted,
    marginTop: spacing.xxs,
  },
});

export default StatTile;
