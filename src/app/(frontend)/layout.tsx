import React from 'react';
import './styles.css';
import Header from '@/components/Header';
import { cookies } from 'next/headers';
import { DARK_THEME, DARK_THEME_CLASS, THEME_COOKIE } from '@/utils/theme/constants';

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props;
  const cookieStore = await cookies();
  const isDark = cookieStore.get(THEME_COOKIE)?.value === DARK_THEME;

  return (
    <html lang='fr' className={isDark ? DARK_THEME_CLASS : undefined}>
      <body className='relative min-h-screen bg-white text-black dark:bg-zinc-950 dark:text-white w-full flex flex-col'>
        <div className='relative z-10 flex flex-col flex-1'>
          <Header initialIsDark={isDark} />
          <main className='flex-1 relative'>{children}</main>
        </div>
      </body>
    </html>
  );
}
