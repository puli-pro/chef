import type { Metadata } from 'next';
import './globals.css';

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
    <html lang="en">
      <body className="antialiased selection:bg-amber-200 selection:text-amber-950">
        {children}
      </body>
    </html>
  );
}
