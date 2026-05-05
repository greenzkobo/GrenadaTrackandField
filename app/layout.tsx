import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Grenada Track',
  description: 'Grenada Track and Field leaderboards and records',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
