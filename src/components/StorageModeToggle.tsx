import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useAppContext } from '../context/AppContext';
import { palette, spacing } from '../theme';
import type { StorageMode } from '../types';

const MODES: Array<{ id: StorageMode; label: string; helper: string }> = [
  { id: 'local', label: 'Modo Local', helper: 'Mantém credenciais apenas no dispositivo.' },
  { id: 'remote', label: 'Modo Remoto', helper: 'Sincroniza com serviço em nuvem simulado.' },
];

export function StorageModeToggle(): React.JSX.Element {
  const { storageMode, setStorageMode } = useAppContext();
  return (
    <View style={styles.container}>
      {MODES.map((mode) => {
        const selected = storageMode === mode.id;
        return (
          <Pressable
            key={mode.id}
            onPress={() => setStorageMode(mode.id)}
            style={[styles.card, selected && styles.cardSelected]}
          >
            <Text style={styles.title}>{mode.label}</Text>
            <Text style={styles.helper}>{mode.helper}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing.md,
    marginVertical: spacing.md,
  },
  card: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    padding: spacing.md,
    backgroundColor: palette.surface,
  },
  cardSelected: {
    borderColor: palette.accent,
    shadowColor: palette.accent,
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 12,
    elevation: 4,
  },
  title: {
    color: palette.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  helper: {
    color: palette.textSecondary,
    marginTop: spacing.xs,
    fontSize: 12,
  },
});
