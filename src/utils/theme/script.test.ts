import { afterEach, describe, expect, it, vi } from 'vitest';
import { THEME_INIT_SCRIPT } from './script';

const runBeforePaint = () => new Function(THEME_INIT_SCRIPT)();
const systemPrefersDark = (prefersDark: boolean) =>
  vi.stubGlobal('matchMedia', () => ({ matches: prefersDark }));
const savedTheme = () => document.cookie.match(/(?:^|; )theme=(\w+)/)?.[1];
const isDark = () => document.documentElement.classList.contains('dark');

afterEach(() => {
  vi.unstubAllGlobals();
  document.cookie = 'theme=; path=/; max-age=0';
  document.documentElement.classList.remove('dark');
});

describe('theme applied before the first paint', () => {
  it('applies the saved theme', () => {
    document.cookie = 'theme=dark; path=/';
    systemPrefersDark(false);

    runBeforePaint();

    expect(isDark()).toBe(true);
  });

  it("follows the device's preference on a first visit and remembers it", () => {
    systemPrefersDark(true);

    runBeforePaint();

    expect([isDark(), savedTheme()]).toEqual([true, 'dark']);
  });

  it("keeps a saved choice over the device's preference", () => {
    document.cookie = 'theme=light; path=/';
    systemPrefersDark(true);

    runBeforePaint();

    expect([isDark(), savedTheme()]).toEqual([false, 'light']);
  });
});
