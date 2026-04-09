import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Calensync — Premium Wall Calendar",
  description:
    "A stunning interactive wall calendar with date range selection, notes, and GSAP animations.",
  openGraph: {
    title: "Calensync — Premium Wall Calendar",
    description: "Interactive calendar with date range selection & notes",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <Script id="theme-init" strategy="beforeInteractive">
          {`(() => {
            const storageKey = 'calensync-theme-preference';
            const stored = window.localStorage.getItem(storageKey);
            const preferred = stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
            const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            const resolvedTheme = preferred === 'system' ? systemTheme : preferred;
            document.documentElement.dataset.theme = resolvedTheme;
            document.documentElement.dataset.themePreference = preferred;
          })();`}
        </Script>
        {children}
      </body>
    </html>
  );
}
