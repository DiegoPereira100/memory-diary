import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useAppContext } from '../context/AppContext';
import { palette, spacing } from '../theme';
import { PrimaryButton } from '../components/PrimaryButton';
import { ObservationCard } from '../components/ObservationCard';
import { formatObservationDate } from '../utils/formatters';
import type { AppTabParamList } from '../navigation/types';

export function DashboardScreen(): React.JSX.Element {
  const { user, entries, logout } = useAppContext();
  const navigation = useNavigation<NavigationProp<AppTabParamList>>();
  const nextEntry = entries[0];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Text style={styles.greeting}>Bem-vindo, {user?.email?.split('@')[0] || 'agente'}</Text>
      <Text style={styles.description}>
        Use o app para registrar recordações com foto, local e lembrete na agenda.
      </Text>

      <View style={styles.highlight}>
        <Text style={styles.highlightTitle}>Próxima recordação</Text>
        {nextEntry ? (
          <Text style={styles.highlightText}>
            {nextEntry.title} em {formatObservationDate(nextEntry.scheduledFor)}
          </Text>
        ) : (
          <Text style={styles.highlightText}>Nenhum registro ainda. Comece fotografando algo interessante!</Text>
        )}
        <PrimaryButton label="Nova anotação" onPress={() => navigation.navigate('Registrar')} style={styles.highlightButton} />
      </View>

      <Text style={styles.sectionTitle}>Recordações recentes</Text>
      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ObservationCard entry={item} />}
        ListEmptyComponent={<Text style={styles.empty}>Sem anotações registradas.</Text>}
        contentContainerStyle={entries.length === 0 ? styles.emptyContainer : undefined}
      />

      <PrimaryButton label="Encerrar sessão" onPress={logout} style={styles.logout} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
    padding: spacing.lg,
  },
  greeting: { color: palette.textPrimary, fontSize: 22, fontWeight: '700' },
  description: { color: palette.textSecondary, marginTop: spacing.xs },
  highlight: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: 20,
    backgroundColor: palette.elevated,
    borderWidth: 1,
    borderColor: palette.border,
  },
  highlightTitle: { color: palette.textSecondary, textTransform: 'uppercase', fontSize: 12 },
  highlightText: { color: palette.textPrimary, fontSize: 16, marginTop: spacing.sm },
  highlightButton: { marginTop: spacing.md },
  sectionTitle: {
    marginTop: spacing.xl,
    marginBottom: spacing.md,
    color: palette.textPrimary,
    fontWeight: '600',
    fontSize: 18,
  },
  empty: { color: palette.textSecondary, marginTop: spacing.lg },
  emptyContainer: { flexGrow: 1, justifyContent: 'center', alignItems: 'center' },
  logout: { marginTop: spacing.lg },
});
