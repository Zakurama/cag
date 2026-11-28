import { TH, TR } from '@/utils/Table';
import Content from './Content';
import Icon from '@/utils/Icons';
import type { SortColumn, SortDirection } from '@/utils/Table/Sort/types';
import type { ActiveSort } from '../types';
import { COLUMNS } from './constants';

interface TableHeaderProps {
  activeSort: ActiveSort | null;
  onReorder: (column: SortColumn, direction: SortDirection) => void;
}

const TableHeader: React.FC<TableHeaderProps> = ({ activeSort, onReorder }) => {
  const isActive = (column: SortColumn, direction: SortDirection) =>
    activeSort?.column === column && activeSort.direction === direction;

  return (
    <thead className='backdrop-blur-xs bg-black/10 dark:bg-white/10 shadow-sm'>
      <TR>
        {COLUMNS.map(({ label, icon, sortBy }) => (
          <TH key={label} ariaLabel={label}>
            {sortBy ? (
              <Content
                icon={icon}
                isAscending={isActive(sortBy, 'asc')}
                isDescending={isActive(sortBy, 'desc')}
                onReorderAsc={() => onReorder(sortBy, 'asc')}
                onReorderDesc={() => onReorder(sortBy, 'desc')}
                columnLabel={label}
              />
            ) : (
              <div title={label}>
                <Icon sprite='table' id={icon} />
              </div>
            )}
          </TH>
        ))}
      </TR>
    </thead>
  );
};

export default TableHeader;
