import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ThemeToggle from '.';

const systemPrefersDark = (prefersDark: boolean) =>
  vi.stubGlobal('matchMedia', () => ({ matches: prefersDark }));

const savedTheme = () => document.cookie.match(/(?:^|; )theme=(\w+)/)?.[1];
const isDark = () => document.documentElement.classList.contains('dark');

afterEach(() => {
  vi.unstubAllGlobals();
  document.cookie = 'theme=; path=/; max-age=0';
  document.documentElement.classList.remove('dark');
});

describe('theme toggle', () => {
  it('switches to dark mode and remembers the choice', async () => {
    systemPrefersDark(false);
    render(<ThemeToggle initialIsDark={false} />);

    await userEvent.click(screen.getByRole('button', { name: 'Activer le mode sombre' }));

    expect([isDark(), savedTheme()]).toEqual([true, 'dark']);
    expect(screen.getByRole('button', { name: 'Activer le mode clair' })).toBeInTheDocument();
  });

  it("follows the device's preference on a first visit", () => {
    systemPrefersDark(true);

    render(<ThemeToggle initialIsDark={false} />);

    expect([isDark(), savedTheme()]).toEqual([true, 'dark']);
  });

  it("keeps a saved choice over the device's preference", () => {
    document.cookie = 'theme=light; path=/';
    systemPrefersDark(true);

    render(<ThemeToggle initialIsDark={false} />);

    expect([isDark(), savedTheme()]).toEqual([false, 'light']);
  });
});
