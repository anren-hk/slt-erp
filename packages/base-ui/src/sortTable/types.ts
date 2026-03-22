import type { TableProps } from 'antd';
import type { DragEndEvent } from '@dnd-kit/core';
import type { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities';

export type SortTableProps = TableProps & {
  rowKey: string;
  onDragEnd: (e: DragEndEvent, sortedDataSource: any[]) => void;
};

export type SortTableUIProps = SortTableProps & {
  afterDragEnd: (e: DragEndEvent) => void;
};

export interface RowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  'data-row-key': string;
}

export interface RowContextProps {
  listeners?: SyntheticListenerMap;
  setActivatorNodeRef?: (element: HTMLElement | null) => void;
}
