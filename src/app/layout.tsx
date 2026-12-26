import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const INTER_FONT = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'SafeFlow — Blindar. Entregar. Comprovar.',
  description:
    'Estação de trabalho 100% local para mascarar dados sensíveis (LGPD), montar entregas por área e gerar comprovantes em PDF sem enviar nada para servidores.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={INTER_FONT.variable}>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}