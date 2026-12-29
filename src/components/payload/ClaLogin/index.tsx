import { Banner, Button } from '@payloadcms/ui';
import type { ServerProps } from 'payload';
import { CLA_ERROR_MESSAGES, CLA_ERROR_PARAM, OIDC_LOGIN_URL } from '@/service/oidc/constants';
import { getOidcSettings } from '@/service/oidc/provider';

/** Sign-in with CLA, above the password form. Absent when the server has no CLA settings. */
export default function ClaLogin({ searchParams }: ServerProps) {
  const errorCode = searchParams?.[CLA_ERROR_PARAM];
  const errorMessage = Object.entries(CLA_ERROR_MESSAGES).find(([code]) => code === errorCode)?.[1];

  return (
    <>
      {errorMessage && (
        <div role='alert'>
          <Banner type='error'>{errorMessage}</Banner>
        </div>
      )}
      {getOidcSettings() && (
        <Button el='anchor' url={OIDC_LOGIN_URL} size='large'>
          Se connecter avec CLA
        </Button>
      )}
    </>
  );
}
