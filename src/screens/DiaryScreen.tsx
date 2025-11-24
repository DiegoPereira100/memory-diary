import React from 'react';
import { Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ObservationCard } from '../components/ObservationCard';
import { useAppContext } from '../context/AppContext';
import { palette, spacing } from '../theme';

export function DiaryScreen(): React.JSX.Element {
  const { entries } = useAppContext();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Text style={styles.title}>Diário de recordações</Text>
      <Text style={styles.helper}>Cada anotação guarda foto, local e lembrete no calendário.</Text>

      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ObservationCard entry={item} />}
        ListEmptyComponent={<Text style={styles.empty}>Registre algo em "Registrar" para começar.</Text>}
        contentContainerStyle={entries.length === 0 ? styles.emptyContainer : undefined}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
    padding: spacing.lg,
  },
  title: { color: palette.textPrimary, fontSize: 20, fontWeight: '600' },
  helper: { color: palette.textSecondary, marginTop: spacing.xs, marginBottom: spacing.md },
  empty: { color: palette.textSecondary, marginTop: spacing.lg },
  emptyContainer: { flexGrow: 1, justifyContent: 'center', alignItems: 'center' },
});
