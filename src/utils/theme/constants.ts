import type { Theme } from './types';

/** Cookie holding the visitor's theme, read by the server layout and set by the toggle. */
export const THEME_COOKIE = 'theme';

const ONE_YEAR_IN_SECONDS = 365 * 24 * 60 * 60;
export const THEME_COOKIE_MAX_AGE_SECONDS = ONE_YEAR_IN_SECONDS;

export const DARK_THEME: Theme = 'dark';
export const LIGHT_THEME: Theme = 'light';

/** Class on <html> that turns Tailwind's `dark:` variants on. */
export const DARK_THEME_CLASS = 'dark';

export const PREFERS_DARK_QUERY = '(prefers-color-scheme: dark)';
