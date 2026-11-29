import Catalogue from '@/components/GamePage/Catalogue';
import GamePageRender from '@/components/GamePage';
import { Metadata } from 'next';
import { Suspense } from 'react';

export default function GamePage() {
  return (
    <div>
      <h1 className='text-3xl font-bold text-center mb-6'>Catalogue des jeux</h1>
      <Suspense fallback={<GamePageRender games={[]} />}>
        <Catalogue />
      </Suspense>
    </div>
  );
}

export const metadata: Metadata = {
  title: "Centr'All Games - Jeux",
  description:
    "Découvrez notre vaste catalogue de jeux de société à emprunter ou à jouer sur place avec Centr'All Games.",
};
