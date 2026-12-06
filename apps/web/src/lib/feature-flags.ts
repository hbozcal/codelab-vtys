/**
 * NEXT_PUBLIC_FF_* — unset veya false ise özellik kapalı (nav'da gizlenir).
 */

function envFlag(name: string): boolean {
  const v = process.env[name];
  if (v === undefined || v === "") return false;
  return v === "1" || v.toLowerCase() === "true" || v.toLowerCase() === "yes";
}

function signInFeatureEnabled(): boolean {
  const explicit = process.env.NEXT_PUBLIC_FF_SIGNIN;
  if (explicit !== undefined && explicit !== "") {
    return envFlag("NEXT_PUBLIC_FF_SIGNIN");
  }
  return Boolean(process.env.AUTH_SECRET?.trim());
}

function flagWithDevDefault(name: string, devDefault: boolean): boolean {
  const v = process.env[name];
  if (v !== undefined && v !== "") return envFlag(name);
  if (devDefault && process.env.NODE_ENV === "development") return true;
  return false;
}

export const featureFlags = {
  certificates: flagWithDevDefault("NEXT_PUBLIC_FF_CERTIFICATES", true),
  aiTutor: flagWithDevDefault("NEXT_PUBLIC_FF_AI_TUTOR", true),
  spaces: envFlag("NEXT_PUBLIC_FF_SPACES"),
  upgrade: envFlag("NEXT_PUBLIC_FF_UPGRADE"),
  signin: signInFeatureEnabled(),
} as const;

export type FeatureFlagKey = keyof typeof featureFlags;

export function isFeatureEnabled(flag: FeatureFlagKey): boolean {
  return featureFlags[flag];
}