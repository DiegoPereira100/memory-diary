import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform, Alert, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { StorageModeToggle } from '../components/StorageModeToggle';
import { useAppContext } from '../context/AppContext';
import { PrimaryButton } from '../components/PrimaryButton';
import { palette, spacing } from '../theme';
import type { AuthCredentials } from '../types';
import type { RootStackParamList } from '../navigation/types';

export function LoginScreen(): React.JSX.Element {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { login, storageMode } = useAppContext();
  const [form, setForm] = useState<AuthCredentials>({ email: '', password: '' });
  const [loading, setLoading] = useState<boolean>(false);

  const onChange = (field: keyof AuthCredentials, value: string): void => setForm((prev) => ({ ...prev, [field]: value }));

  const handleLogin = async (): Promise<void> => {
    setLoading(true);
    try {
      await login(form);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Não foi possível autenticar.';
      Alert.alert('Ops!', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.container}>
        <Text style={styles.heading}>Diário de Recordações</Text>
        <Text style={styles.description}>
          Entre para registrar descobertas da aula com foto, localização automática e lembrete no calendário.
        </Text>

        <StorageModeToggle />

        <View style={styles.formGroup}>
          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            autoCapitalize="none"
            placeholder="ex: aluno@escola.com"
            placeholderTextColor={palette.textSecondary}
            value={form.email}
            onChangeText={(text) => onChange('email', text)}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Senha</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            placeholder="Senha do diário"
            placeholderTextColor={palette.textSecondary}
            value={form.password}
            onChangeText={(text) => onChange('password', text)}
          />
        </View>

        {storageMode === 'remote' ? (
          <Text style={styles.helper}>
            Cadastros remotos são sincronizados e salvos no servidor(simulado).
          </Text>
        ) : (
          <Text style={styles.helper}>No modo local, as credenciais ficam no dispositivo.</Text>
        )}

        <PrimaryButton label={loading ? 'Conectando...' : 'Entrar'} onPress={handleLogin} disabled={loading} style={styles.cta} />

        <Pressable style={styles.switch} onPress={() => navigation.navigate('Register')}>
          <Text style={styles.switchText}>Ainda não tem conta? Cadastre-se</Text>
        </Pressable>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboard: { flex: 1, backgroundColor: palette.background },
  safe: { flex: 1, backgroundColor: palette.background },
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  heading: {
    color: palette.textPrimary,
    fontSize: 28,
    fontWeight: '700',
  },
  description: {
    color: palette.textSecondary,
    marginTop: spacing.sm,
    fontSize: 15,
  },
  formGroup: {
    marginTop: spacing.lg,
  },
  label: {
    color: palette.textSecondary,
    marginBottom: spacing.xs,
    fontSize: 13,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    padding: spacing.md,
    color: palette.textPrimary,
    backgroundColor: palette.surface,
  },
  helper: {
    marginTop: spacing.sm,
    color: palette.textSecondary,
    fontSize: 12,
  },
  cta: {
    marginTop: spacing.xl,
  },
  switch: {
    marginTop: spacing.lg,
    alignItems: 'center',
  },
  switchText: {
    color: palette.accent,
    fontWeight: '600',
  },
});
