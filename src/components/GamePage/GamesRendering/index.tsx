import { Game } from '@/payload-types';
import TableHeader from './TableHeader';
import TableBody from './TableBody';
import { useMemo, useState } from 'react';
import { GameComparatorFactory } from '@/utils/Table/Sort';
import type { SortColumn, SortDirection } from '@/utils/Table/Sort/types';
import type { ActiveSort } from './types';

interface GamesRenderingProps {
  games: Game[];
}

const GamesRendering: React.FC<GamesRenderingProps> = ({ games }) => {
  const [activeSort, setActiveSort] = useState<ActiveSort | null>(null);

  const handleReorder = (column: SortColumn, direction: SortDirection) => {
    setActiveSort((previous) => {
      // Clicking the active sort again turns sorting off
      if (previous?.column === column && previous.direction === direction) {
        return null;
      }
      return { column, direction };
    });
  };

  const sortedGames = useMemo(() => {
    if (!activeSort) return games;

    const comparator = GameComparatorFactory.create(activeSort.column, activeSort.direction);
    return [...games].sort((a, b) => comparator.compare(a, b));
  }, [games, activeSort]);

  return (
    <div className='w-full overflow-x-auto mb-4'>
      <table className='w-full rounded-lg overflow-hidden table-auto border-collapse game-table'>
        <TableHeader activeSort={activeSort} onReorder={handleReorder} />
        <TableBody games={sortedGames} />
      </table>
    </div>
  );
};

export default GamesRendering;
