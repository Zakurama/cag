import { render, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import SignOut from '.';

const router = vi.hoisted(() => ({ replace: vi.fn() }));
const auth = vi.hoisted(() => ({ user: null as object | null, logOut: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('@payloadcms/ui', () => ({ useAuth: () => auth, LoadingOverlay: () => null }));

beforeEach(() => {
  router.replace.mockReset();
  auth.logOut.mockReset().mockResolvedValue(true);
});

it('closes the session, then goes to the home page', async () => {
  auth.user = { id: 1 };
  auth.logOut.mockImplementation(async () => {
    expect(router.replace).not.toHaveBeenCalled();
    return true;
  });

  render(<SignOut />);

  await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/'));
  expect(auth.logOut).toHaveBeenCalledTimes(1);
});

it('goes to the home page even when signing out fails or nobody is signed in', async () => {
  auth.user = { id: 1 };
  auth.logOut.mockRejectedValue(new Error('network'));
  const { unmount } = render(<SignOut />);
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/'));
  unmount();
  router.replace.mockReset();

  auth.user = null;
  render(<SignOut />);

  await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/'));
});
