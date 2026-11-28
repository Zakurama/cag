'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import {
  DARK_THEME,
  DARK_THEME_CLASS,
  LIGHT_THEME,
  PREFERS_DARK_QUERY,
  THEME_COOKIE,
  THEME_COOKIE_MAX_AGE_SECONDS,
} from '@/utils/theme/constants';
import type { Theme } from '@/utils/theme/types';

function getThemeCookie(): string | undefined {
  return document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${THEME_COOKIE}=`))
    ?.split('=')[1];
}

function setThemeCookie(theme: Theme) {
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=${THEME_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
}

const themeOf = (isDark: boolean): Theme => (isDark ? DARK_THEME : LIGHT_THEME);

function adoptSystemThemeOnFirstVisit(serverIsDark: boolean): boolean {
  if (getThemeCookie()) return serverIsDark;

  const prefersDark = window.matchMedia(PREFERS_DARK_QUERY).matches;
  if (prefersDark !== serverIsDark) {
    document.documentElement.classList.toggle(DARK_THEME_CLASS, prefersDark);
  }
  setThemeCookie(themeOf(prefersDark));
  return prefersDark;
}

interface ThemeToggleProps {
  initialIsDark: boolean;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ initialIsDark }) => {
  const [isDark, setIsDark] = useState(initialIsDark);

  useEffect(() => {
    setIsDark(adoptSystemThemeOnFirstVisit(initialIsDark));
  }, [initialIsDark]);

  const toggleTheme = () => {
    const nextIsDark = !document.documentElement.classList.contains(DARK_THEME_CLASS);
    document.documentElement.classList.toggle(DARK_THEME_CLASS, nextIsDark);
    setThemeCookie(themeOf(nextIsDark));
    setIsDark(nextIsDark);
  };

  return (
    <button
      onClick={toggleTheme}
      className='p-2 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition cursor-pointer'
      aria-label={isDark ? 'Activer le mode clair' : 'Activer le mode sombre'}
    >
      {isDark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
};

export default ThemeToggle;
