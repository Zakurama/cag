import type { SortColumn, SortDirection } from '@/utils/Table/Sort/types';

/** The sort the visitor picked in the catalogue; `null` keeps the original order. */
export interface ActiveSort {
  column: SortColumn;
  direction: SortDirection;
}
