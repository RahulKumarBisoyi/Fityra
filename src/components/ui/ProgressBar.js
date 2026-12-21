/**
 * Fityra UI Component — ProgressBar
 * Visual indicator for progress, goals, and nutrition targets.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import colors from '../../theme/colors';

export function ProgressBar({
  progress = 0, // 0 to 1
  color = colors.primary,
  trackColor = colors.cardBorder,
  height = 8,
  style,
}) {
  const clampedProgress = Math.min(1, Math.max(0, progress));

  return (
    <View style={[styles.track, { backgroundColor: trackColor, height, borderRadius: height / 2 }, style]}>
      <View
        style={[
          styles.fill,
          {
            backgroundColor: color,
            width: `${clampedProgress * 100}%`,
            borderRadius: height / 2,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});

export default ProgressBar;
