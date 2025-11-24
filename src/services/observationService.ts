import { format } from 'date-fns';
import type { Observation, ObservationLocation } from '../types';

export const OBSERVATIONS_KEY = 'diario:entries';

export interface ObservationPayload {
  title: string;
  mood: string;
  location?: ObservationLocation;
  photoUri: string | null;
  scheduledFor?: string;
  calendarEventId?: string;
}

export function buildObservation(payload: ObservationPayload): Observation {
  return {
    id: `${Date.now()}-${Math.round(Math.random() * 1000)}`,
    title: payload.title,
    mood: payload.mood,
    location: payload.location,
    photoUri: payload.photoUri,
    scheduledFor: payload.scheduledFor,
    calendarEventId: payload.calendarEventId,
    createdAt: new Date().toISOString(),
  };
}

export function describeObservation(entry: Observation): string {
  const when = entry.scheduledFor
    ? format(new Date(entry.scheduledFor), "dd/MM 'às' HH:mm")
    : 'Sem horário definido';
  const where = entry.location?.label ?? 'Local não registrado';
  return `${entry.title} • ${when} • ${where}`;
}
