import bcrypt from "bcryptjs";

const DEMO_EMAIL_DEFAULT = "demo@codelab.local";
const DEMO_PASSWORD_DEFAULT = "demo1234";

export function demoEmail(): string {
  return (process.env.AUTH_DEMO_EMAIL ?? DEMO_EMAIL_DEFAULT).trim().toLowerCase();
}

export function demoPasswordPlain(): string {
  return process.env.AUTH_DEMO_PASSWORD ?? DEMO_PASSWORD_DEFAULT;
}

let demoPasswordHash: string | undefined;

function demoPasswordHashForCompare(): string {
  if (!demoPasswordHash) {
    demoPasswordHash = bcrypt.hashSync(demoPasswordPlain(), 10);
  }
  return demoPasswordHash;
}

export type DemoAuthUser = {
  id: string;
  email: string;
  name: string;
};

/** Validates demo credentials; does not check AUTH_SECRET (caller gates sign-in). */
export async function validateDemoCredentials(
  email: string,
  password: string
): Promise<DemoAuthUser | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !password) return null;
  if (normalized !== demoEmail()) return null;

  const ok = await bcrypt.compare(password, demoPasswordHashForCompare());
  if (!ok) return null;

  return {
    id: normalized,
    email: normalized,
    name: "Demo kullanıcı",
  };
}