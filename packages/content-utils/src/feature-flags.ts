/** NEXT_PUBLIC_FF_* env keys used by apps/web (runtime logic stays in the app). */
export const FEATURE_FLAG_ENV = {
  certificates: "NEXT_PUBLIC_FF_CERTIFICATES",
  spaces: "NEXT_PUBLIC_FF_SPACES",
  upgrade: "NEXT_PUBLIC_FF_UPGRADE",
  signin: "NEXT_PUBLIC_FF_SIGNIN",
} as const;

export type FeatureFlagEnvKey = keyof typeof FEATURE_FLAG_ENV;