import React from 'react';
import './styles.css';
import Header from '@/components/Header';
import { THEME_INIT_SCRIPT } from '@/utils/theme/script';

export default function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props;

  return (
    // The head script sets the theme class before React hydrates
    <html lang='fr' suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className='relative min-h-screen bg-white text-black dark:bg-zinc-950 dark:text-white w-full flex flex-col'>
        <div className='relative z-10 flex flex-col flex-1'>
          <Header />
          <main className='flex-1 relative'>{children}</main>
        </div>
      </body>
    </html>
  );
}
