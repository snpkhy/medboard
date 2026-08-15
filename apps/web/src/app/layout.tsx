import { Analytics } from '@vercel/analytics/react';
import type { Metadata } from 'next';

import { themeInitScript } from '../theme/ColorModeProvider';
import { inter } from '../theme/font';

import Providers from './providers';

export const metadata: Metadata = {
  title: 'MedBoard - medical jobs',
  description: 'Find medical jobs and hire medical professionals',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.className} suppressHydrationWarning>
      <head>
        {/* Applies the stored/system theme before hydration to avoid a flash. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body style={{ margin: 0 }}>
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
