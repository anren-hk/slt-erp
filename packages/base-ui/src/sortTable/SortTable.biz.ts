import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import type { SortTableProps, SortTableUIProps } from './types';

export const useSortTable = (props: SortTableProps): SortTableUIProps => {
  const { rowKey, dataSource = [], onDragEnd } = props;

  const afterDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;

    if (active.id !== over?.id) {
      const activeIndex = dataSource.findIndex(
        (record) => record[rowKey] === active?.id,
      );
      const overIndex = dataSource.findIndex(
        (record) => record[rowKey] === over?.id,
      );
      const sortedList = arrayMove(dataSource, activeIndex, overIndex);
      onDragEnd(e, sortedList);
    }
  };

  return {
    ...props,
    afterDragEnd,
  };
};
