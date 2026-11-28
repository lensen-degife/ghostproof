import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { AppProviders } from '@/components/providers/AppProviders';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  title: {
    default: 'GhostProof — AI-Referee Escrow on Solana Devnet',
    template: '%s · GhostProof',
  },
  description:
    'Verified work. Locked funds. Spoken verdicts. No ghosts. Solana Devnet freelance escrow powered by Pollar, Firecrawl, Gemini, ElevenLabs, and Supabase.',
  icons: {
    icon: '/icon.svg',
  },
  openGraph: {
    title: 'GhostProof — AI-Referee Escrow on Solana Devnet',
    description:
      'Two-step persistence escrow on Solana Devnet with 5-layer anti-injection defense and spoken ElevenLabs verdicts.',
    type: 'website',
    siteName: 'GhostProof',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${jakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col selection:bg-[#7BEA5A]/30 selection:text-white">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
