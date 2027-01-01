import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'phish.bingo',
  description: 'Live setlist bingo. Pick your songs before the show, then watch your board fill in.',
};

export const viewport: Viewport = { themeColor: '#17153a' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
