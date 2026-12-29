'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import LogoLink from './LogoLink';
import Links from './Links';
import { Menu, X } from 'lucide-react';
import SocialButtons from './SocialButtons';
import ThemeToggle from './ThemeToggle';
import { GUEST } from '@/service/users/constants';
import type { User } from '@/payload-types';
import {
  ADMIN_LINK,
  CURRENT_USER_ENDPOINT,
  GAMES_LINK,
  HOME_LINK,
  SIGN_IN_LINK,
  SIGN_OUT_LINK,
} from './constants';
import type { NavLink } from './types';

/** Links that depend on who is looking; none until the session check answers (`undefined`). */
function getAccountLinks(user: User | null | undefined): NavLink[] {
  if (user === undefined) return [];
  if (user === null) return [SIGN_IN_LINK];
  return [user.role === GUEST ? SIGN_OUT_LINK : ADMIN_LINK];
}

export default function Header() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  // Navigating closes the menu: reset it while rendering the new page, no effect needed
  // (https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes)
  const [renderedPathname, setRenderedPathname] = useState(pathname);
  if (pathname !== renderedPathname) {
    setRenderedPathname(pathname);
    setIsOpen(false);
  }
  const [user, setUser] = useState<User | null>();

  const links: NavLink[] = [HOME_LINK, GAMES_LINK, ...getAccountLinks(user)];

  useEffect(() => {
    const fetchUser = async () => {
      const req = await fetch(CURRENT_USER_ENDPOINT);
      const data = await req.json();
      setUser(data.user ?? null);
    };
    fetchUser();
  }, []);

  return (
    <header className='flex flex-col items-center pt-8 pb-6 px-8 text-center relative z-50'>
      <div className='backdrop-blur-xs bg-black/10 dark:bg-white/10 container max-w-6xl flex flex-row items-center justify-between w-full border border-black/10 dark:border-white/30 shadow-[0_0_25px_rgba(0,0,0,0.1)] dark:shadow-[0_0_25px_rgba(255,255,255,0.1)] px-6 py-2 rounded-full relative'>
        <LogoLink isActive={pathname === '/'} />

        {/* Desktop section */}
        <div className='hidden md:flex items-center space-x-4'>
          <Links links={links} />
          <ThemeToggle />
          <SocialButtons />
        </div>

        {/* Burger button (mobile only) */}
        <button
          className='md:hidden p-2 rounded-lg hover:bg-white/10 transition'
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Mobile dropdown */}
        {isOpen && (
          <div className='absolute top-full left-0 w-full mt-3 bg-white/70 dark:bg-black/70 backdrop-blur-md rounded-2xl border border-black/20 dark:border-white/20 shadow-lg md:hidden animate-fade-in z-50 flex flex-col items-center space-y-4 py-6'>
            <Links links={links} />
            <ThemeToggle />
            <SocialButtons />
          </div>
        )}
      </div>
    </header>
  );
}
