import type { Metadata, Viewport } from 'next';
import { Courier_Prime, Dela_Gothic_One } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const font = Courier_Prime({ weight: '700', subsets: ['latin'] });
const display = Dela_Gothic_One({ weight: '400', subsets: ['latin'], variable: '--display' });

export const metadata: Metadata = {
  title: { default: 'Imaginary Craft', template: '%s - Imaginary Craft' },
  description: 'A two-player duel where anything you can imagine is a weapon.',
  openGraph: { title: 'Imaginary Craft', description: 'A two-player duel where anything you can imagine is a weapon.', type: 'website' },
  twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: '#040210', width: 'device-width', initialScale: 1, interactiveWidget: 'resizes-content' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={display.variable}>
      <body className={font.className}>{children}</body>
    </html>
  );
}
