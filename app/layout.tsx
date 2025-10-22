import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  metadataBase: new URL('https://agentic-90951882.vercel.app'),
  title: 'Quantum Branches',
  description: 'Explore parallel timelines from your choices.',
  openGraph: {
    title: 'Quantum Branches',
    description: 'Explore parallel timelines from your choices.',
    url: 'https://agentic-90951882.vercel.app',
    siteName: 'Quantum Branches',
    images: [
      { url: '/og.png', width: 1200, height: 630, alt: 'Quantum Branches' }
    ],
    locale: 'en_US',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Quantum Branches',
    description: 'Explore parallel timelines from your choices.',
    images: ['/og.png']
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-ink text-white antialiased">
        {children}
      </body>
    </html>
  );
}
