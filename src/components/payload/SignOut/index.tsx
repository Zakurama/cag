'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { LoadingOverlay, useAuth } from '@payloadcms/ui';
import { HOME_PATH } from '@/utils/site/constants';

/** Replaces Payload's sign-out page, which leads to the login form instead of the site. */
export default function SignOut() {
  const { logOut, user } = useAuth();
  const router = useRouter();
  const hasStarted = useRef(false);

  useEffect(() => {
    // Signing out changes `user`, which runs this effect again
    if (hasStarted.current) return;
    hasStarted.current = true;

    const signOut = async () => {
      try {
        if (user) await logOut();
      } catch {
        // The home page still shows whether the person is signed in
      }
      router.replace(HOME_PATH);
    };
    signOut();
  }, [logOut, router, user]);

  return <LoadingOverlay loadingText='Déconnexion…' />;
}
