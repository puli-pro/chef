import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono, Instrument_Serif } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

const instrument = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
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
    <html lang="en" className={`${jakarta.variable} ${mono.variable} ${instrument.variable}`}>
      <body className="antialiased selection:bg-amber-200 selection:text-amber-950 font-sans">
        {children}
      </body>
    </html>
  );
}
