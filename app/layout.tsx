import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google';
import { GeistMono } from 'geist/font/mono';
import { PwaSetup } from '@/components/InstallApp';
import { AuthProvider } from '@/components/AuthProvider';
import { MobileTabs } from '@/components/MobileTabs';
import './globals.css';

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const ui = Instrument_Sans({ subsets: ['latin'], variable: '--font-ui', display: 'swap' });

export const metadata: Metadata = {
  title: 'PULSE',
  description: 'Five short skill challenges. One rating.',
  appleWebApp: { capable: true, title: 'PULSE', statusBarStyle: 'black' },
};
export const viewport: Viewport = { themeColor: '#0B0D10', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${ui.variable} ${GeistMono.variable}`}>
      <body><AuthProvider>{children}<MobileTabs /></AuthProvider><PwaSetup /></body>
    </html>
  );
}
