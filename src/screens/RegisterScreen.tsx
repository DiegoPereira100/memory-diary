import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform, Alert, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { StorageModeToggle } from '../components/StorageModeToggle';
import { useAppContext } from '../context/AppContext';
import { PrimaryButton } from '../components/PrimaryButton';
import { registerLocal, registerRemote } from '../services/authService';
import { palette, spacing } from '../theme';
import type { AuthCredentials, RegisterPayload } from '../types';
import type { RootStackParamList } from '../navigation/types';

export function RegisterScreen(): React.JSX.Element {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { storageMode, login } = useAppContext();
  const [form, setForm] = useState<RegisterPayload>({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState<boolean>(false);

  const onChange = (field: keyof RegisterPayload, value: string): void => setForm((prev) => ({ ...prev, [field]: value }));

  const handleRegister = async (): Promise<void> => {
    setLoading(true);
    try {
      if (storageMode === 'remote') {
        await registerRemote(form);
      } else {
        await registerLocal(form);
      }
      const credentials: AuthCredentials = { email: form.email ?? '', password: form.password ?? '' };
      await login(credentials);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Não foi possível cadastrar.';
      Alert.alert('Cadastro', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.container}>
        <Text style={styles.heading}>Criar conta</Text>
        <Text style={styles.description}>
          Escolha o modo de armazenamento e crie sua conta para acessar o diário.
        </Text>

        <StorageModeToggle />

        <View style={styles.formGroup}>
          <Text style={styles.label}>Nome</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Diego Silva"
            placeholderTextColor={palette.textSecondary}
            value={form.name}
            onChangeText={(text) => onChange('name', text)}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            autoCapitalize="none"
            placeholder="ex: diego@email.com"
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
            placeholder="Senha"
            placeholderTextColor={palette.textSecondary}
            value={form.password}
            onChangeText={(text) => onChange('password', text)}
          />
        </View>

        {storageMode === 'remote' ? (
          <Text style={styles.helper}>Cadastros remotos são sincronizados e salvos no servidor(simulado).</Text>
        ) : (
          <Text style={styles.helper}>No modo local, o cadastro fica salvo apenas neste dispositivo.</Text>
        )}

        <PrimaryButton
          label={loading ? 'Cadastrando...' : 'Criar e entrar'}
          onPress={handleRegister}
          disabled={loading}
          style={styles.cta}
        />

        <Pressable style={styles.switch} onPress={() => navigation.goBack()}>
          <Text style={styles.switchText}>Já tem conta? Fazer login</Text>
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
  heading: { color: palette.textPrimary, fontSize: 28, fontWeight: '700' },
  description: { color: palette.textSecondary, marginTop: spacing.sm, fontSize: 15 },
  formGroup: { marginTop: spacing.lg },
  label: { color: palette.textSecondary, marginBottom: spacing.xs, fontSize: 13 },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    padding: spacing.md,
    color: palette.textPrimary,
    backgroundColor: palette.surface,
  },
  helper: { marginTop: spacing.sm, color: palette.textSecondary, fontSize: 12 },
  cta: { marginTop: spacing.xl },
  switch: { marginTop: spacing.lg, alignItems: 'center' },
  switchText: { color: palette.accent, fontWeight: '600' },
});
