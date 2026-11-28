'use client';

import { useEffect, useSyncExternalStore } from 'react';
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

/** The `dark` class on <html> is the source of truth: the server sets it from the cookie. */
const isDocumentDark = () => document.documentElement.classList.contains(DARK_THEME_CLASS);

function subscribeToDocumentTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}

function applyTheme(isDark: boolean) {
  document.documentElement.classList.toggle(DARK_THEME_CLASS, isDark);
  setThemeCookie(themeOf(isDark));
}

/** Without a saved choice, follow the device's preference and remember it. */
function adoptSystemThemeOnFirstVisit() {
  if (getThemeCookie()) return;
  applyTheme(window.matchMedia(PREFERS_DARK_QUERY).matches);
}

interface ThemeToggleProps {
  initialIsDark: boolean;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ initialIsDark }) => {
  const isDark = useSyncExternalStore(
    subscribeToDocumentTheme,
    isDocumentDark,
    () => initialIsDark,
  );

  useEffect(adoptSystemThemeOnFirstVisit, []);

  const toggleTheme = () => applyTheme(!isDocumentDark());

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
