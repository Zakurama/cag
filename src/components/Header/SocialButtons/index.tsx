import Icon from '@/utils/Icons';
import { SOCIAL_LINKS } from './constants';

const SocialButtons: React.FC = () => {
  return (
    <div className='flex space-x-4'>
      {SOCIAL_LINKS.map(({ href, platform, hoverColor }) => (
        <a
          key={platform}
          href={href}
          target='_blank'
          rel='noopener noreferrer'
          aria-label={`Suivez-nous sur ${platform}`}
        >
          <Icon sprite='socials' id={platform} hoverColor={hoverColor} />
        </a>
      ))}
    </div>
  );
};

export default SocialButtons;
