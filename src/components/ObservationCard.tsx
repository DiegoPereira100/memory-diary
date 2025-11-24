import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import type { Observation } from '../types';
import { palette, spacing } from '../theme';
import { formatObservationDate } from '../utils/formatters';

interface ObservationCardProps {
  entry: Observation;
}

export function ObservationCard({ entry }: ObservationCardProps): React.JSX.Element {
  return (
    <View style={styles.card}>
      {entry.photoUri ? <Image source={{ uri: entry.photoUri }} style={styles.thumbnail} /> : null}
      <View style={styles.content}>
        <Text style={styles.title}>{entry.title}</Text>
        <Text style={styles.meta}>{entry.mood}</Text>
        <Text style={styles.meta}>{formatObservationDate(entry.scheduledFor)}</Text>
        <Text style={styles.meta}>{entry.location?.label ?? 'Local não registrado'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: spacing.md,
    borderRadius: 16,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  thumbnail: {
    width: 72,
    height: 72,
    borderRadius: 12,
  },
  content: { flex: 1 },
  title: {
    color: palette.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  meta: {
    color: palette.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
});
