/**
 * NEXT_PUBLIC_FF_* — unset veya false ise özellik kapalı (nav'da gizlenir).
 */

function envFlag(name: string): boolean {
  const v = process.env[name];
  if (v === undefined || v === "") return false;
  return v === "1" || v.toLowerCase() === "true" || v.toLowerCase() === "yes";
}

export const featureFlags = {
  certificates: envFlag("NEXT_PUBLIC_FF_CERTIFICATES"),
  spaces: envFlag("NEXT_PUBLIC_FF_SPACES"),
  upgrade: envFlag("NEXT_PUBLIC_FF_UPGRADE"),
  signin: envFlag("NEXT_PUBLIC_FF_SIGNIN"),
} as const;

export type FeatureFlagKey = keyof typeof featureFlags;

export function isFeatureEnabled(flag: FeatureFlagKey): boolean {
  return featureFlags[flag];
}