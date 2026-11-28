import type { Metadata, Viewport } from 'next';
import '../styles/globals.css';
import {
  cormorantGaramond,
  jetBrainsMono,
  sourceSerifPro,
} from '@/components/FontLoader';

export const metadata: Metadata = {
  title: 'Entre o Ser e o Parecer',
  description: 'Experiência filosófica surreal com paralaxe, constelações e estrelas',
  keywords: ['filosofia', 'paralaxe', 'constelações', 'surreal', 'consciência'],
  openGraph: {
    title: 'Entre o Ser e o Parecer',
    description: 'Uma jornada filosófica através das camadas da consciência',
    type: 'website',
    locale: 'pt_PT',
  },
};

export const viewport: Viewport = {
  themeColor: '#0a0a12',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-PT">
      <head />
      <body className={`${cormorantGaramond.variable} ${sourceSerifPro.variable} ${jetBrainsMono.variable}`}>{children}</body>
    </html>
  );
}