import {
  DARK_THEME,
  DARK_THEME_CLASS,
  LIGHT_THEME,
  PREFERS_DARK_QUERY,
  THEME_COOKIE,
  THEME_COOKIE_MAX_AGE_SECONDS,
} from './constants';

/**
 * Inlined in <head> so the saved theme (or the device's, on a first visit) is applied before
 * the first paint. The server never reads the theme cookie, which keeps pages prerenderable.
 */
export const THEME_INIT_SCRIPT = `(function () {
  try {
    var saved = document.cookie.match(/(?:^|; )${THEME_COOKIE}=(\\w+)/);
    var theme = saved
      ? saved[1]
      : window.matchMedia('${PREFERS_DARK_QUERY}').matches
        ? '${DARK_THEME}'
        : '${LIGHT_THEME}';
    if (!saved) {
      document.cookie =
        '${THEME_COOKIE}=' + theme + '; path=/; max-age=${THEME_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax';
    }
    document.documentElement.classList.toggle('${DARK_THEME_CLASS}', theme === '${DARK_THEME}');
  } catch (error) {}
})();`;
