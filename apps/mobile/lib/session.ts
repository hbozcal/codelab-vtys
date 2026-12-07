import AsyncStorage from '@react-native-async-storage/async-storage';

const SESSION_KEY = 'codelab_session';
const AUTH_USER_KEY = 'codelab_auth_user';
const AUTH_TOKEN_KEY = 'codelab_auth_token';

export type AuthUser = {
  id: string;
  email: string;
  displayName: string;
};

function uuidV4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/** Anonymous progress key — sent as `codelab_session` cookie on API calls. */
export async function getSessionId(): Promise<string> {
  const existing = await AsyncStorage.getItem(SESSION_KEY);
  if (existing) return existing;
  const id = uuidV4();
  await AsyncStorage.setItem(SESSION_KEY, id);
  return id;
}

export async function getAuthToken(): Promise<string | null> {
  const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
  return token?.trim() || null;
}

export async function getAuthUser(): Promise<AuthUser | null> {
  const raw = await AsyncStorage.getItem(AUTH_USER_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as AuthUser;
    if (!parsed?.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function setAuthSession(
  user: AuthUser,
  sessionToken: string
): Promise<void> {
  await AsyncStorage.multiSet([
    [AUTH_USER_KEY, JSON.stringify(user)],
    [AUTH_TOKEN_KEY, sessionToken],
  ]);
}

export async function clearAuthSession(): Promise<void> {
  await AsyncStorage.multiRemove([AUTH_USER_KEY, AUTH_TOKEN_KEY]);
}

/** @deprecated Prefer setAuthSession after server sign-in */
export async function setAuthUser(user: AuthUser | null): Promise<void> {
  if (!user) {
    await clearAuthSession();
    return;
  }
  await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
}

/** Demo profile without server token (certificates + UI display name). */
export async function setLocalProfile(displayName: string, email?: string): Promise<AuthUser> {
  const id = `local:${uuidV4()}`;
  const user: AuthUser = {
    id,
    email: email?.trim().toLowerCase() || `${id.replace(':', '-')}@codelab.local`,
    displayName: displayName.trim(),
  };
  await setAuthUser(user);
  return user;
}

export async function updateAuthDisplayName(displayName: string): Promise<void> {
  const user = await getAuthUser();
  if (!user) return;
  await setAuthUser({ ...user, displayName: displayName.trim() });
}