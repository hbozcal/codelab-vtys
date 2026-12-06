import type { Metadata } from "next";
import { Source_Sans_3, JetBrains_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { SkipLink } from "@/components/layout/skip-link";
import { TopNav } from "@/components/layout/top-nav";
import { TopicBar } from "@/components/layout/topic-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { PageViewTracker } from "@/components/analytics/page-view";
import { ThemeProvider } from "@/components/theme/theme-provider";
import "./globals.css";

const sans = Source_Sans_3({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "CodeLab VTYS",
    template: "%s · CodeLab VTYS",
  },
  description:
    "W3Schools benzeri öğrenme platformu: konu anlatımı, örnek kod, Try-it ve otomatik veritabanı üretimi.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} className="dark" suppressHydrationWarning>
      <body
        className={`${sans.variable} ${mono.variable} flex min-h-screen flex-col bg-background text-foreground overflow-x-hidden`}
      >
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>
            <SkipLink />
            <TopNav />
            <TopicBar />
            <PageViewTracker />
            <div className="flex-1">{children}</div>
            <SiteFooter />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
