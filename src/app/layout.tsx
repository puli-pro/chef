import type { Metadata } from 'next';
import { Fraunces, Hanken_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { MotionProvider } from '@/components/ui/motion-provider';
import { OfflineGuard } from '@/components/fallback/offline-guard';

// Display: Fraunces, a soft high-contrast serif with optical sizing (headings, month titles, names).
const display = Fraunces({
  subsets: ['latin'],
  axes: ['opsz'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

// Interface: Hanken Grotesk, a clean grotesque with good numerals (all UI text).
const sans = Hanken_Grotesk({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

// Quantities and codes.
const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'CHEF-OS | Automated Catering, Schedule & Ingredient Logistics',
  description:
    'Artisanal web platform for executive chefs and banquet caterers. Availability pegboard, guestbook intake, multi-date menu planner, AI ingredient calculation, customer WhatsApp dispatch, and 48-hour macro highway route guidance.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body className="antialiased font-sans">
        <MotionProvider>
          <OfflineGuard>{children}</OfflineGuard>
        </MotionProvider>
      </body>
    </html>
  );
}
