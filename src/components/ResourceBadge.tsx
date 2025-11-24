import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { palette, spacing } from '../theme';

interface ResourceBadgeProps {
  label: string;
  granted: boolean;
}

export function ResourceBadge({ label, granted }: ResourceBadgeProps): React.JSX.Element {
  return (
    <View style={[styles.badge, granted ? styles.badgeGranted : styles.badgePending]}>
      <View style={[styles.dot, granted ? styles.dotGranted : styles.dotPending]} />
      <Text style={styles.text}>
        {label}
        {granted ? ' liberado' : ' pendente'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  badgeGranted: {
    backgroundColor: 'rgba(90, 247, 142, 0.15)',
  },
  badgePending: {
    backgroundColor: 'rgba(255, 209, 102, 0.15)',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dotGranted: {
    backgroundColor: palette.success,
  },
  dotPending: {
    backgroundColor: palette.warning,
  },
  text: {
    color: palette.textPrimary,
    fontSize: 12,
  },
});
