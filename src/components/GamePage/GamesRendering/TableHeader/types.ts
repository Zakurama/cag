import type { IconProps } from '@/utils/Icons';
import type { SortColumn } from '@/utils/Table/Sort/types';

export interface CatalogueColumn {
  label: string;
  icon: IconProps<'table'>['id'];
  /** Absent for columns that cannot be sorted. */
  sortBy?: SortColumn;
  /**
   * Tailwind width class. Fixed widths keep the headings still while the catalogue loads or a
   * search filters rows. The column without one takes the remaining space.
   */
  widthClass?: string;
}
