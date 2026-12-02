import type { Metadata } from "next";
import { Source_Sans_3, JetBrains_Mono } from "next/font/google";
import { SkipLink } from "@/components/layout/skip-link";
import { TopNav } from "@/components/layout/top-nav";
import { TopicBar } from "@/components/layout/topic-bar";
import { PageViewTracker } from "@/components/analytics/page-view";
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="dark">
      <body className={`${sans.variable} ${mono.variable} min-h-screen bg-background text-foreground`}>
        <SkipLink />
        <TopNav />
        <TopicBar />
        <PageViewTracker />
        {children}
      </body>
    </html>
  );
}
