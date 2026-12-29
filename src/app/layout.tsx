import './globals.css';

import { AntdRegistry } from '@ant-design/nextjs-registry';
import type { Metadata, Viewport } from 'next';
import { Orbitron } from 'next/font/google';
import type { ReactNode } from 'react';

import MainLayout from '@/components/MainLayout/MainLayout';
import { Providers } from '@/providers/Providers';

const orbitron = Orbitron({ subsets: ['latin'], variable: '--font-orbitron', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Star Wars Explorer', template: '%s | Star Wars Explorer' },
  description:
    'Browse films, characters, planets, starships, vehicles and species from the Star Wars universe.',
  icons: { icon: '/starwars-favicon.png' },
};

export const viewport: Viewport = { themeColor: '#000000' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={orbitron.variable}>
      <body>
        {/* Extracts antd's CSS-in-JS on the server so the first paint is already styled. */}
        <AntdRegistry>
          <Providers>
            <MainLayout>{children}</MainLayout>
          </Providers>
        </AntdRegistry>
      </body>
    </html>
  );
}
