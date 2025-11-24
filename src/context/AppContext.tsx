import React, { createContext, useContext, useReducer, useEffect, useMemo, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginLocal, loginRemote, loadStoredSession, logoutSession, SESSION_KEY } from '../services/authService';
import { OBSERVATIONS_KEY } from '../services/observationService';
import type { AuthCredentials, Observation, StorageMode, UserSession } from '../types';

interface AppState {
  isLoading: boolean;
  user: UserSession | null;
  storageMode: StorageMode;
  entries: Observation[];
}

type AppAction =
  | { type: 'RESTORE_SESSION'; payload: Partial<AppState> }
  | { type: 'SET_STORAGE_MODE'; payload: StorageMode }
  | { type: 'LOGIN_SUCCESS'; payload: UserSession }
  | { type: 'LOGOUT' }
  | { type: 'UPSERT_ENTRIES'; payload: Observation[] };

export interface AppContextValue extends AppState {
  login: (credentials: AuthCredentials) => Promise<UserSession>;
  logout: () => Promise<void>;
  setStorageMode: (mode: StorageMode) => Promise<void>;
  persistEntries: (entries: Observation[]) => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const initialState: AppState = {
  isLoading: true,
  user: null,
  storageMode: 'local',
  entries: [],
};

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'RESTORE_SESSION':
      return {
        ...state,
        user: action.payload.user ?? null,
        storageMode: action.payload.storageMode ?? 'local',
        entries: action.payload.entries ?? [],
        isLoading: action.payload.isLoading ?? false,
      };
    case 'SET_STORAGE_MODE':
      return { ...state, storageMode: action.payload };
    case 'LOGIN_SUCCESS':
      return { ...state, user: action.payload, isLoading: false };
    case 'LOGOUT':
      return { ...state, user: null, entries: [] };
    case 'UPSERT_ENTRIES':
      return { ...state, entries: action.payload };
    default:
      return state;
  }
}

interface AppProviderProps {
  children: React.ReactNode;
}

export function AppProvider({ children }: AppProviderProps): React.JSX.Element {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    async function bootstrap() {
      try {
        const [session, storedEntries] = await Promise.all([
          loadStoredSession(),
          AsyncStorage.getItem(OBSERVATIONS_KEY),
        ]);
        dispatch({
          type: 'RESTORE_SESSION',
          payload: {
            user: session,
            storageMode: session?.storageMode ?? 'local',
            entries: storedEntries ? (JSON.parse(storedEntries) as Observation[]) : [],
          },
        });
      } catch (error) {
        console.warn('Falha ao restaurar sessão', error);
        dispatch({ type: 'RESTORE_SESSION', payload: {} });
      }
    }

    bootstrap();
  }, []);

  const setStorageMode = useCallback(async (mode: StorageMode) => {
    dispatch({ type: 'SET_STORAGE_MODE', payload: mode });
    if (state.user) {
      const nextSession = { ...state.user, storageMode: mode };
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
      dispatch({ type: 'LOGIN_SUCCESS', payload: nextSession });
    }
  }, [state.user]);

  const login = useCallback(async (credentials: AuthCredentials) => {
    const payload = { ...credentials, storageMode: state.storageMode };
    const session = state.storageMode === 'remote'
      ? await loginRemote(payload)
      : await loginLocal(payload);
    dispatch({ type: 'LOGIN_SUCCESS', payload: session });
    return session;
  }, [state.storageMode]);

  const logout = useCallback(async () => {
    await logoutSession();
    await AsyncStorage.removeItem(OBSERVATIONS_KEY);
    dispatch({ type: 'LOGOUT' });
  }, []);

  const persistEntries = useCallback(async (entries: Observation[]) => {
    await AsyncStorage.setItem(OBSERVATIONS_KEY, JSON.stringify(entries));
    dispatch({ type: 'UPSERT_ENTRIES', payload: entries });
  }, []);

  const value = useMemo<AppContextValue>(() => ({
    ...state,
    login,
    logout,
    setStorageMode,
    persistEntries,
  }), [state, login, logout, setStorageMode, persistEntries]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext deve ser usado dentro de AppProvider');
  }
  return ctx;
}
