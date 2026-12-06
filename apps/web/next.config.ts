import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
  "img-src 'self' data: blob:",
  "font-src 'self' data: https://cdn.jsdelivr.net",
  "connect-src 'self' https://cdn.jsdelivr.net",
  "worker-src 'self' blob:",
  "frame-src 'self'",
  "child-src 'self' blob:",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const signInPublicFlag =
  process.env.NEXT_PUBLIC_FF_SIGNIN ??
  (process.env.AUTH_SECRET?.trim() ? "true" : undefined);

const publicEnv: Record<string, string> = {};
if (signInPublicFlag !== undefined) {
  publicEnv.NEXT_PUBLIC_FF_SIGNIN = signInPublicFlag;
}
if (process.env.NODE_ENV === "development") {
  if (process.env.NEXT_PUBLIC_FF_AI_TUTOR === undefined) {
    publicEnv.NEXT_PUBLIC_FF_AI_TUTOR = "true";
  }
  if (process.env.NEXT_PUBLIC_FF_CERTIFICATES === undefined) {
    publicEnv.NEXT_PUBLIC_FF_CERTIFICATES = "true";
  }
}

const nextConfig: NextConfig = {
  transpilePackages: [
    "@codelab/db",
    "@codelab/content-utils",
    "@codelab/ui-tokens",
  ],
  ...(Object.keys(publicEnv).length > 0 ? { env: publicEnv } : {}),
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  output: "standalone",
  // MDX içerik dosyalarının sunucu tarafında okunması için
  serverExternalPackages: ["gray-matter"],
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      path: false,
      crypto: false,
    };
    return config;
  },
};

export default withNextIntl(nextConfig);
