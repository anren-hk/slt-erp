import { SortTableUI } from './SortTable.ui';
import type { SortTableProps } from './types';
import { useSortTable } from './SortTable.biz';

type Props = SortTableProps;

export const SortTable = (props: Props) => {
  const params = useSortTable(props);

  return <SortTableUI {...params} />;
};
