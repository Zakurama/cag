import { Game } from '@/payload-types';
import TableHeader from './TableHeader';
import TableBody from './TableBody';
import { useMemo, useState } from 'react';
import { GameComparatorFactory } from '@/utils/Table/Sort';
import type { SortColumn, SortDirection } from '@/utils/Table/Sort/types';
import type { ActiveSort } from './types';
import { COLUMNS } from './TableHeader/constants';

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
      {/* Below 56rem the table scrolls sideways rather than squeezing the name column */}
      <table className='w-full min-w-224 rounded-lg overflow-hidden table-fixed border-collapse game-table'>
        <colgroup>
          {COLUMNS.map(({ label, widthClass }) => (
            <col key={label} className={widthClass} />
          ))}
        </colgroup>
        <TableHeader activeSort={activeSort} onReorder={handleReorder} />
        <TableBody games={sortedGames} />
      </table>
    </div>
  );
};

export default GamesRendering;
