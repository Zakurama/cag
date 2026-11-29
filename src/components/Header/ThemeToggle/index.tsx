'use client';

import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';
import {
  DARK_THEME,
  DARK_THEME_CLASS,
  LIGHT_THEME,
  THEME_COOKIE,
  THEME_COOKIE_MAX_AGE_SECONDS,
} from '@/utils/theme/constants';

/** The `dark` class on <html> is the source of truth, set before paint by THEME_INIT_SCRIPT. */
const isDocumentDark = () => document.documentElement.classList.contains(DARK_THEME_CLASS);

/** On the server the theme is unknown: the icons switch with CSS, only the label waits. */
const isServerDark = () => false;

function subscribeToDocumentTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}

function applyTheme(isDark: boolean) {
  document.documentElement.classList.toggle(DARK_THEME_CLASS, isDark);
  const theme = isDark ? DARK_THEME : LIGHT_THEME;
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=${THEME_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
}

const ThemeToggle: React.FC = () => {
  const isDark = useSyncExternalStore(subscribeToDocumentTheme, isDocumentDark, isServerDark);

  return (
    <button
      onClick={() => applyTheme(!isDocumentDark())}
      className='p-2 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition cursor-pointer'
      aria-label={isDark ? 'Activer le mode clair' : 'Activer le mode sombre'}
    >
      <Sun size={20} className='hidden dark:block' />
      <Moon size={20} className='dark:hidden' />
    </button>
  );
};

export default ThemeToggle;
