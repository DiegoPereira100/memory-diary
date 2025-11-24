import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AuthCredentials, RegisterPayload, StorageMode, UserSession } from '../types';

export const SESSION_KEY = 'diario:session';
const LOCAL_USERS_KEY = 'diario:users';
const REMOTE_USERS_KEY = 'diario:remoteUsers';
const REMOTE_LOGIN_ENDPOINT = 'https://dummyjson.com/auth/login';
const REMOTE_REGISTER_ENDPOINT = 'https://dummyjson.com/users/add';

type SessionPayload = {
  email: string;
  token: string;
  storageMode: StorageMode;
};

type StoredUser = {
  id: string;
  name: string;
  email: string;
  password: string;
};

const DEFAULT_REMOTE_USERS: StoredUser[] = [
  {
    id: 'remote-default-eve',
    name: 'Eve Holt',
    email: 'eve.holt@reqres.in',
    password: 'cityslicka',
  },
];

function createSessionPayload({ email, token, storageMode }: SessionPayload): UserSession {
  return {
    email,
    token,
    storageMode,
    loggedInAt: new Date().toISOString(),
  };
}

async function loadUsers(key: string, seed: StoredUser[] = []): Promise<StoredUser[]> {
  const raw = await AsyncStorage.getItem(key);
  if (raw) {
    return JSON.parse(raw) as StoredUser[];
  }
  if (seed.length) {
    await AsyncStorage.setItem(key, JSON.stringify(seed));
    return seed;
  }
  return [];
}

async function persistUsers(key: string, users: StoredUser[]): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(users));
}

async function persistSession(session: UserSession): Promise<void> {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function findStoredUser(users: StoredUser[], email: string, password: string): StoredUser | undefined {
  return users.find(
    (user) => user.email.toLowerCase() === email.toLowerCase() && user.password === password,
  );
}

export async function loginLocal({ email, password }: AuthCredentials): Promise<UserSession> {
  if (!email || !password) {
    throw new Error('Informe usuário e senha para o modo local.');
  }
  const users = await loadUsers(LOCAL_USERS_KEY);
  const found = findStoredUser(users, email, password);
  if (!found) {
    throw new Error('Credenciais não encontradas no modo local. Cadastre-se antes de entrar.');
  }
  const session = createSessionPayload({
    email,
    token: `local-${Date.now()}`,
    storageMode: 'local',
  });
  await persistSession(session);
  return session;
}

export async function loginRemote({ email, password }: AuthCredentials): Promise<UserSession> {
  if (!email || !password) {
    throw new Error('Informe e-mail e senha para o modo remoto.');
  }
  const registeredRemoteUsers = await loadUsers(REMOTE_USERS_KEY, DEFAULT_REMOTE_USERS);
  const stored = findStoredUser(registeredRemoteUsers, email, password);
  if (stored) {
    const session = createSessionPayload({
      email,
      token: `remote-stored-${Date.now()}`,
      storageMode: 'remote',
    });
    await persistSession(session);
    return session;
  }

  const response = await fetch(REMOTE_LOGIN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: email, password, expiresInMins: 60 }),
  });
  if (!response.ok) {
    throw new Error('Não foi possível validar no serviço remoto. Cadastre-se ou use o usuário padrão.');
  }
  const data = await response.json();
  const session = createSessionPayload({
    email,
    token: data.token ?? `remote-${Date.now()}`,
    storageMode: 'remote',
  });
  await persistSession(session);
  return session;
}

export async function loadStoredSession(): Promise<UserSession | null> {
  const raw = await AsyncStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as UserSession) : null;
}

export async function logoutSession(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_KEY);
}

export async function registerLocal({ name, email, password }: RegisterPayload): Promise<{ email: string }> {
  if (!name || !email || !password) {
    throw new Error('Preencha nome, e-mail e senha para cadastrar.');
  }
  const users = await loadUsers(LOCAL_USERS_KEY);
  const exists = users.some((user) => user.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    throw new Error('Já existe um cadastro local com este e-mail.');
  }
  const nextUsers = [...users, { id: Date.now().toString(), name, email, password }];
  await persistUsers(LOCAL_USERS_KEY, nextUsers);
  return { email };
}

export async function registerRemote({ name, email, password }: RegisterPayload): Promise<{ email: string }> {
  if (!name || !email || !password) {
    throw new Error('Informe nome, e-mail e senha para cadastrar no modo remoto.');
  }
  const users = await loadUsers(REMOTE_USERS_KEY, DEFAULT_REMOTE_USERS);
  const exists = users.some((user) => user.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    throw new Error('Já existe um cadastro remoto com este e-mail.');
  }
  const payload = {
    firstName: name.split(' ')[0] ?? name,
    lastName: name.split(' ').slice(1).join(' ') || 'Observador',
    email,
    password,
    username: email.toLowerCase(),
  };
  try {
    await fetch(REMOTE_REGISTER_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    console.warn('Falha ao contatar serviço remoto, usando cadastro offline', error);
  }
  const nextUsers = [...users, { id: Date.now().toString(), name, email, password }];
  await persistUsers(REMOTE_USERS_KEY, nextUsers);
  return { email };
}
