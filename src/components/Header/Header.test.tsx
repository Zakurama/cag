import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Header from '.';

const navigation = vi.hoisted(() => ({ pathname: '/' }));
vi.mock('next/navigation', () => ({ usePathname: () => navigation.pathname }));

const signedIn = (user: object | null) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ user })),
  );

/** Lets the session check finish and React apply its result. */
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));

beforeEach(() => {
  navigation.pathname = '/';
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  signedIn(null);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('header', () => {
  it('offers the admin panel to a signed-in member', async () => {
    signedIn({ id: 1, email: 'member@example.com' });

    render(<Header initialIsDark={false} />);

    expect((await screen.findAllByRole('link', { name: 'Admin' }))[0]).toHaveAttribute(
      'href',
      '/admin',
    );
  });

  it('does not offer the admin panel to visitors', async () => {
    render(<Header initialIsDark={false} />);

    await settle();
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Jeux' })[0]).toHaveAttribute('href', '/games');
  });
});

describe('mobile menu', () => {
  it('opens from the menu button, which then offers to close it', async () => {
    render(<Header initialIsDark={false} />);
    await settle();

    await userEvent.click(screen.getByRole('button', { name: 'Ouvrir le menu' }));

    expect(screen.getByRole('button', { name: 'Fermer le menu' })).toBeInTheDocument();
  });

  it('closes when the visitor moves to another page', async () => {
    const { rerender } = render(<Header initialIsDark={false} />);
    await settle();
    await userEvent.click(screen.getByRole('button', { name: 'Ouvrir le menu' }));

    navigation.pathname = '/games';
    rerender(<Header initialIsDark={false} />);

    expect(screen.getByRole('button', { name: 'Ouvrir le menu' })).toBeInTheDocument();
  });

  it('stays closed when the visitor comes back to the page it was opened on', async () => {
    const { rerender } = render(<Header initialIsDark={false} />);
    await settle();
    await userEvent.click(screen.getByRole('button', { name: 'Ouvrir le menu' }));

    navigation.pathname = '/games';
    rerender(<Header initialIsDark={false} />);
    navigation.pathname = '/';
    rerender(<Header initialIsDark={false} />);

    expect(screen.getByRole('button', { name: 'Ouvrir le menu' })).toBeInTheDocument();
  });
});
