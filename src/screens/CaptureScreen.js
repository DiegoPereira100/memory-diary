import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, Pressable, TextInput, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { ResourceBadge } from '../components/ResourceBadge';
import { PrimaryButton } from '../components/PrimaryButton';
import { palette, spacing } from '../theme';
import { ensureLocationPermissions, captureCurrentLocation } from '../services/locationService';
import { ensureCalendarAvailability, scheduleObservationEvent } from '../services/calendarService';
import { buildObservation } from '../services/observationService';
import { useAppContext } from '../context/AppContext';
import { formatObservationDate } from '../utils/formatters';

const MOODS = [
  'Curioso',
  'Inspirador',
  'Precisa de atenção',
  'Desafiador',
  'Divertido',
  'Para compartilhar',
];

export function CaptureScreen() {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [locationReady, setLocationReady] = useState(false);
  const [calendarReady, setCalendarReady] = useState(false);
  const [photoUri, setPhotoUri] = useState(null);
  const [location, setLocation] = useState(null);
  const [title, setTitle] = useState('Observação rápida');
  const [mood, setMood] = useState(MOODS[0]);
  const [scheduledAt, setScheduledAt] = useState(new Date(Date.now() + 60 * 60 * 1000));
  const [submitting, setSubmitting] = useState(false);
  const [showIOSPicker, setShowIOSPicker] = useState(false);
  const cameraRef = useRef(null);
  const { entries, persistEntries } = useAppContext();

  useEffect(() => {
    async function askPermissions() {
      try {
        if (!cameraPermission?.granted) {
          await requestCameraPermission();
        }
        await ensureLocationPermissions();
        setLocationReady(true);
        await ensureCalendarAvailability();
        setCalendarReady(true);
      } catch (error) {
        Alert.alert('Permissões', error.message);
      }
    }
    askPermissions();
  }, [cameraPermission, requestCameraPermission]);

  const handleCapture = async () => {
    try {
      if (!cameraPermission?.granted) {
        await requestCameraPermission();
      }
      const snapshot = await cameraRef.current?.takePictureAsync({ quality: 0.7 });
      if (snapshot?.uri) {
        setPhotoUri(snapshot.uri);
        const coords = await captureCurrentLocation();
        setLocation(coords);
      }
    } catch (error) {
      Alert.alert('Câmera', 'Não foi possível capturar a imagem.');
    }
  };

  const openDatePicker = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        mode: 'date',
        value: scheduledAt,
        onChange: (_, selectedDate) => {
          if (!selectedDate) {
            return;
          }
          const nextDate = new Date(selectedDate);
          nextDate.setHours(scheduledAt.getHours(), scheduledAt.getMinutes(), 0, 0);
          setScheduledAt(nextDate);
          DateTimePickerAndroid.open({
            mode: 'time',
            value: nextDate,
            onChange: (_, selectedTime) => {
              if (!selectedTime) {
                return;
              }
              const finalDate = new Date(nextDate);
              finalDate.setHours(selectedTime.getHours(), selectedTime.getMinutes(), 0, 0);
              setScheduledAt(finalDate);
            },
          });
        },
      });
    } else {
      setShowIOSPicker(true);
    }
  };

  const handleObservationSave = async () => {
    if (!photoUri) {
      Alert.alert('Registro incompleto', 'Capture uma foto antes de agendar.');
      return;
    }
    if (!location) {
      Alert.alert('Localização', 'Precisamos da localização para guardar no diário.');
      return;
    }
    setSubmitting(true);
    try {
      const notes = `${mood} • ${location.label}`;
      const { eventId } = await scheduleObservationEvent({
        title,
        notes,
        startDate: scheduledAt,
      });
      const observation = buildObservation({
        title,
        mood,
        location,
        photoUri,
        scheduledFor: scheduledAt.toISOString(),
        calendarEventId: eventId,
      });
      await persistEntries([observation, ...entries].slice(0, 15));
      Alert.alert('Anotação salva', 'Registro sincronizado com calendário e localização.');
      setPhotoUri(null);
    } catch (error) {
      Alert.alert('Agenda', error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const allGranted = cameraPermission?.granted && locationReady && calendarReady;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Registrar observação</Text>
      <Text style={styles.subtitle}>Integre foto, localização e lembrete no calendário em poucos toques.</Text>

      <View style={styles.statusRow}>
        <ResourceBadge label="Câmera" granted={!!cameraPermission?.granted} />
        <ResourceBadge label="GPS" granted={locationReady} />
        <ResourceBadge label="Agenda" granted={calendarReady} />
      </View>

      {allGranted ? (
        <View style={styles.cameraWrapper}>
          <CameraView ref={cameraRef} style={styles.camera} facing="back">
            <View style={styles.cameraOverlay}>
              <Pressable style={styles.captureButton} onPress={handleCapture}>
                <Text style={styles.captureLabel}>Capturar</Text>
              </Pressable>
            </View>
          </CameraView>
        </View>
      ) : (
        <View style={styles.permissionCard}>
          <Text style={styles.permissionText}>Conceda todas as permissões para liberar a câmera.</Text>
        </View>
      )}

      {photoUri ? <Image source={{ uri: photoUri }} style={styles.preview} /> : null}

      <View style={styles.formGroup}>
        <Text style={styles.label}>Título da observação</Text>
        <TextInput value={title} onChangeText={setTitle} style={styles.input} placeholder="Ex: Experiência na sala 2" placeholderTextColor={palette.textSecondary} />
      </View>

      <View style={styles.chipsRow}>
        {MOODS.map((option) => (
          <Pressable
            key={option}
            onPress={() => setMood(option)}
            style={[styles.chip, mood === option && styles.chipSelected]}
          >
            <Text style={styles.chipText}>{option}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.scheduleRow}>
        <View>
          <Text style={styles.label}>Lembrar em</Text>
          <Text style={styles.scheduleValue}>{formatObservationDate(scheduledAt)}</Text>
        </View>
        <PrimaryButton label="Escolher" onPress={openDatePicker} style={styles.scheduleButton} />
      </View>
      {showIOSPicker ? (
        <DateTimePicker
          value={scheduledAt}
          mode="datetime"
          display="inline"
          onChange={(_, value) => {
            if (value) setScheduledAt(value);
            setShowIOSPicker(false);
          }}
        />
      ) : null}

      <View style={styles.locationCard}>
        <Text style={styles.label}>Local</Text>
        <Text style={styles.locationText}>{location?.label ?? 'Capture uma foto para capturar o local automaticamente'}</Text>
      </View>

      <PrimaryButton
        label={submitting ? 'Sincronizando...' : 'Salvar no diário'}
        onPress={handleObservationSave}
        disabled={submitting || !photoUri}
        style={styles.submit}
      />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.background },
  container: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  title: { color: palette.textPrimary, fontSize: 22, fontWeight: '700' },
  subtitle: { color: palette.textSecondary, marginTop: spacing.xs },
  statusRow: { flexDirection: 'row', marginTop: spacing.md, gap: spacing.sm, flexWrap: 'wrap' },
  cameraWrapper: { marginTop: spacing.lg, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: palette.border },
  camera: { height: 260 },
  cameraOverlay: { flex: 1, justifyContent: 'flex-end', padding: spacing.md },
  captureButton: {
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingVertical: spacing.sm,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.accent,
  },
  captureLabel: { color: palette.textPrimary, textAlign: 'center', fontWeight: '600' },
  permissionCard: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
  },
  permissionText: { color: palette.textSecondary },
  preview: {
    marginTop: spacing.md,
    width: '100%',
    height: 180,
    borderRadius: 16,
  },
  formGroup: { marginTop: spacing.lg },
  label: { color: palette.textSecondary, marginBottom: spacing.xs },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    padding: spacing.md,
    color: palette.textPrimary,
    backgroundColor: palette.surface,
  },
  chipsRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md, flexWrap: 'wrap' },
  chip: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.border,
  },
  chipSelected: { borderColor: palette.accent, backgroundColor: 'rgba(255, 90, 95, 0.15)' },
  chipText: { color: palette.textPrimary },
  scheduleRow: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scheduleValue: { color: palette.textPrimary, fontSize: 16, fontWeight: '600' },
  scheduleButton: { width: 140 },
  locationCard: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
  },
  locationText: { color: palette.textPrimary, fontSize: 14 },
  submit: { marginTop: spacing.xl },
});
