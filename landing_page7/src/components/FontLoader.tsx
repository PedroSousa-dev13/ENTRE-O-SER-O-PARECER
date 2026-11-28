// As fontes são servidas localmente. O next/font/google falhava silenciosamente
// com o JetBrains Mono (o Google passou a devolver URLs sem extensão) e a página
// acabava por usar apenas as fontes de fallback do sistema.
import localFont from 'next/font/local';

export const cormorantGaramond = localFont({
  src: [
    {
      path: '../../public/fonts/cormorant-garamond-latin.woff2',
      weight: '300 600',
      style: 'normal',
    },
    {
      path: '../../public/fonts/cormorant-garamond-latin-italic.woff2',
      weight: '300 600',
      style: 'italic',
    },
  ],
  variable: '--font-display',
  display: 'swap',
  preload: true,
  fallback: ['Georgia', 'serif'],
});

export const sourceSerifPro = localFont({
  src: [
    {
      path: '../../public/fonts/source-serif-4-latin.woff2',
      weight: '300 600',
      style: 'normal',
    },
    {
      path: '../../public/fonts/source-serif-4-latin-italic.woff2',
      weight: '300 600',
      style: 'italic',
    },
  ],
  variable: '--font-body',
  display: 'swap',
  preload: true,
  fallback: ['Georgia', 'serif'],
});

export const jetBrainsMono = localFont({
  src: [
    {
      path: '../../public/fonts/jetbrains-mono-latin.woff2',
      weight: '400 500',
      style: 'normal',
    },
  ],
  variable: '--font-mono',
  display: 'swap',
  preload: true,
  fallback: ['ui-monospace', 'monospace'],
});

export function fontClasses(): string {
  return [cormorantGaramond.variable, sourceSerifPro.variable, jetBrainsMono.variable]
    .filter(Boolean)
    .join(' ');
}
