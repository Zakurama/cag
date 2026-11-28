import Row from '@/components/Home/Row';
import {
  CLUB_ROOM_MAP,
  GAMES_PHOTO,
  LILLE_AUX_JEUX_POSTER,
  LILLE_AUX_JEUX_URL,
  MEMBERS_PHOTO,
} from '@/components/Home/constants';
import { Metadata } from 'next';
import Link from 'next/link';
import React from 'react';

export default async function HomePage() {
  return (
    <div className='flex flex-col items-center text-center'>
      <div className='container max-w-[1000px]'>
        <h1 className='text-3xl font-bold mb-6'>Accueil</h1>
        <Row
          imageProperties={MEMBERS_PHOTO}
          title='Qui sommes nous ?'
          reverse={false}
        >
          <p className='text-justify'>
            Centr’All Games est une association loi 1901 composée d’étudiants de
            l’École Centrale de Lille passionnés par les jeux de société. Notre
            association a pour vocation d’organiser des évènements à la fois à
            l’intérieur de l’École mais aussi des évènements destinés à tout le
            monde.
          </p>
        </Row>
        <Row
          imageProperties={CLUB_ROOM_MAP}
          title='Où nous trouver ?'
          reverse={true}
        >
          <p className='text-justify mb-3'>
            Nous somme situés au bâtiment D de la résidence léonard de Vinci.
            Vous pouvez venir nous voir quand vous le souhaitez pour venir
            jouer.
          </p>
          <p className='text-justify'>
            Nous sommes très souvent ouvert, si vous souhaitez venir, vous
            pouvez consulter le nom de la communoté sur Messenger pour vérifier
            si nous sommes bien ouvert. Si vous souhaitez rejoindre la
            communité, vous pouvez contacter un membre de l&apos;association ou
            contacter notre mascotte.
          </p>
        </Row>
        <Row
          imageProperties={GAMES_PHOTO}
          title='Jeux et emprunts'
          reverse={false}
        >
          <p className='text-justify mb-3'>
            Nous possédons une très grande quantité de jeux pour permettre à
            tous de s&apos;amuser. Si vous le souhaitez, vous pouvez aussi
            emprunter des jeux pour les ramener chez vous. Vous pouvez consulter
            l&apos;ensemble des jeux empruntables sur notre page jeux dédié.
          </p>
          <Link
            href='/games'
            className='inline-block mt-2 px-6 py-2 rounded-full border border-black/20 dark:border-white/30
             bg-black/10 dark:bg-white/10 backdrop-blur-xs font-medium
             hover:bg-brand/20 hover:border-brand/60
             transition-all duration-300 shadow-brand-glow'
          >
            Consulter les jeux
          </Link>
        </Row>
        <Row
          imageProperties={LILLE_AUX_JEUX_POSTER}
          title='Lille aux Jeux'
          reverse={true}
        >
          <p className='text-justify'>
            Lille aux Jeux est un événement annuel organisé par Centr’All Games,
            rassemblant des passionnés de jeux de société de toute la région.
            Cet événement vise à promouvoir la culture ludique en offrant un
            espace convivial où les participants peuvent découvrir, apprendre et
            jouer à une vaste sélection de jeux. Pour en savoir plus sur
            l&apos;évènement, vous pouvez directement accéder au site{' '}
            <a
              href={LILLE_AUX_JEUX_URL}
              target='_blank'
              rel='noopener noreferrer'
              className='link underline'
            >
              Lille aux jeux
            </a>
            .
          </p>
        </Row>
      </div>
    </div>
  );
}

export const metadata: Metadata = {
  title: "Centr'All Games - L'Association De Jeux de l'École Centrale de Lille",
  description:
    "Bienvenue sur le site officiel de Centr’All Games, l'association de jeux de l'École Centrale de Lille",
};
