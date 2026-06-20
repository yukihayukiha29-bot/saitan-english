import type { Metadata, Viewport } from "next";
import { Nunito, Inter, Noto_Sans_JP } from "next/font/google";
import "./globals.css";

const display = Nunito({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  variable: "--font-display",
  display: "swap",
});
const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});
const jp = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jp",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SAITAN English — 最短ルートで話せるようになる",
  description:
    "AI conversation practice for Japanese learners. Speak every day, get instant feedback, and take the shortest path to fluent English.",
  applicationName: "SAITAN English",
  appleWebApp: { capable: true, title: "SAITAN English", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#43C7BB",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${jp.variable}`}>
      <body className="font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
