import type { IconProps } from '@/utils/Icons';

export interface SocialLink {
  href: string;
  platform: IconProps<'socials'>['id'];
  /** The platform's brand colour, shown on hover. */
  hoverColor: string;
}
