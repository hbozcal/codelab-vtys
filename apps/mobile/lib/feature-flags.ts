function envFlag(name: string): boolean {
  const v = process.env[name];
  if (v === undefined || v === '') return false;
  return v === '1' || v.toLowerCase() === 'true' || v.toLowerCase() === 'yes';
}

function flagWithDevDefault(name: string, devDefault: boolean): boolean {
  const v = process.env[name];
  if (v !== undefined && v !== '') return envFlag(name);
  if (__DEV__ && devDefault) return true;
  return false;
}

export const featureFlags = {
  certificates: flagWithDevDefault('EXPO_PUBLIC_FF_CERTIFICATES', true),
  aiTutor: flagWithDevDefault('EXPO_PUBLIC_FF_AI_TUTOR', true),
  spaces: envFlag('EXPO_PUBLIC_FF_SPACES'),
  upgrade: envFlag('EXPO_PUBLIC_FF_UPGRADE'),
  signin: flagWithDevDefault('EXPO_PUBLIC_FF_SIGNIN', true),
} as const;

export type FeatureFlagKey = keyof typeof featureFlags;

export function isFeatureEnabled(flag: FeatureFlagKey): boolean {
  return featureFlags[flag];
}