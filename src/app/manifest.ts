import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'SafeFlow — Blindar. Entregar. Comprovar.',
    short_name: 'SafeFlow',
    description:
      'Blindagem local de dados sensíveis (LGPD), passagem de bastão e comprovantes em PDF sem enviar nada para servidores.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F8FAFC',
    theme_color: '#0F172A',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}