import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import ThemeToggle from '.';

const savedTheme = () => document.cookie.match(/(?:^|; )theme=(\w+)/)?.[1];
const isDark = () => document.documentElement.classList.contains('dark');

afterEach(() => {
  document.cookie = 'theme=; path=/; max-age=0';
  document.documentElement.classList.remove('dark');
});

describe('theme toggle', () => {
  it('switches to dark mode and remembers the choice', async () => {
    render(<ThemeToggle />);

    await userEvent.click(screen.getByRole('button', { name: 'Activer le mode sombre' }));

    expect([isDark(), savedTheme()]).toEqual([true, 'dark']);
    expect(screen.getByRole('button', { name: 'Activer le mode clair' })).toBeInTheDocument();
  });

  it('switches back to light mode and remembers it', async () => {
    document.documentElement.classList.add('dark');
    render(<ThemeToggle />);

    await userEvent.click(screen.getByRole('button', { name: 'Activer le mode clair' }));

    expect([isDark(), savedTheme()]).toEqual([false, 'light']);
  });
});
