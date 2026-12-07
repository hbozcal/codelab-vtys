import { Platform } from 'react-native';

const trim = (v: string | undefined, fallback: string) =>
  (v?.trim() || fallback).replace(/\/$/, '');

/**
 * API base URL for `apps/web` (Next.js). Set in `.env` as `EXPO_PUBLIC_API_URL`.
 *
 * | Target | Typical value |
 * | --- | --- |
 * | iOS Simulator / web | `http://localhost:3000` |
 * | Android Emulator | `http://10.0.2.2:3000` (emulator alias for host `localhost`) |
 * | Physical device (LAN) | `http://<your-pc-lan-ip>:3000` (same Wi‑Fi as the phone) |
 *
 * After changing `.env`, restart Expo (`npx expo start -c`).
 */
const defaultApiUrl =
  Platform.OS === 'android' && __DEV__
    ? 'http://10.0.2.2:3000'
    : 'http://localhost:3000';

export const appConfig = {
  apiUrl: trim(process.env.EXPO_PUBLIC_API_URL, defaultApiUrl),
  webUrl: trim(
    process.env.EXPO_PUBLIC_APP_URL,
    trim(process.env.EXPO_PUBLIC_API_URL, defaultApiUrl)
  ),
} as const;

export function webPath(path: string) {
  return `${appConfig.webUrl}${path.startsWith('/') ? path : `/${path}`}`;
}

export const apiUrlSetupNotes = {
  androidEmulator: 'http://10.0.2.2:3000',
  iosSimulator: 'http://localhost:3000',
  physicalDevice: 'http://<LAN-IP>:3000',
} as const;