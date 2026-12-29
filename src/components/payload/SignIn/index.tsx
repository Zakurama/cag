import { LoginView } from '@payloadcms/next/views';
import type { AdminViewServerProps } from 'payload';
import { HOME_PATH } from '@/utils/site/constants';

/**
 * Payload's login page, leading to the home page instead of the admin panel, which guests can't
 * open. Someone sent here from an admin page (`redirect` parameter) still goes back to it.
 */
export default function SignIn(props: AdminViewServerProps) {
  return <LoginView {...props} searchParams={{ redirect: HOME_PATH, ...props.searchParams }} />;
}
