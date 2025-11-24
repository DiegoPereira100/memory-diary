import type { LocationObjectCoords } from 'expo-location';

export type StorageMode = 'local' | 'remote';

export interface ObservationLocation {
  coords?: LocationObjectCoords;
  label: string;
  timestamp?: number;
}

export interface Observation {
  id: string;
  title: string;
  mood: string;
  location?: ObservationLocation;
  photoUri: string | null;
  scheduledFor?: string;
  calendarEventId?: string;
  createdAt: string;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload extends AuthCredentials {
  name?: string;
}

export interface UserSession {
  email: string;
  token: string;
  storageMode: StorageMode;
  loggedInAt: string;
}
