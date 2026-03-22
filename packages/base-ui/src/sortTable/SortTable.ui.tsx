import { HolderOutlined } from '@ant-design/icons';
import { DndContext } from '@dnd-kit/core';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button } from 'antd';
import React, { createContext, useContext, useMemo } from 'react';
import { Table } from '../table';
import type { TableColumnType } from '../table/types';
import type { RowContextProps, RowProps, SortTableUIProps } from './types';

const Row: React.FC<RowProps> = (props) => {
  const {
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
    setNodeRef,
    setActivatorNodeRef,
  } = useSortable({ id: props['data-row-key'] });

  const style: React.CSSProperties = {
    ...props.style,
    transform: CSS.Translate.toString(transform),
    transition,
    ...(isDragging ? { position: 'relative', zIndex: 9999 } : {}),
  };

  const contextValue = useMemo<RowContextProps>(
    () => ({ setActivatorNodeRef, listeners }),
    [setActivatorNodeRef, listeners],
  );

  return (
    <RowContext.Provider value={contextValue}>
      <tr {...props} ref={setNodeRef} style={style} {...attributes} />
    </RowContext.Provider>
  );
};

const RowContext = createContext<RowContextProps>({});

const DragHandle: React.FC = () => {
  const { setActivatorNodeRef, listeners } = useContext(RowContext);
  return (
    <Button
      type="text"
      size="small"
      title="拖拽排序"
      icon={<HolderOutlined />}
      style={{ cursor: 'move' }}
      ref={setActivatorNodeRef}
      {...listeners}
    />
  );
};

export const SortTableUI = (props: SortTableUIProps) => {
  const { rowKey, columns, dataSource = [], afterDragEnd, ...rest } = props;

  const newColumns = useMemo(() => {
    if (columns?.length) {
      return [
        {
          key: 'sort',
          align: 'center',
          title: '排序',
          width: 60,
          render: () => <DragHandle />,
        },
        ...columns,
      ];
    }
  }, [columns]);

  return (
    <DndContext modifiers={[restrictToVerticalAxis]} onDragEnd={afterDragEnd}>
      <SortableContext
        items={dataSource?.map((item) => item[rowKey])}
        strategy={verticalListSortingStrategy}
      >
        <Table
          rowKey={rowKey}
          components={{ body: { row: Row } }}
          columns={newColumns as Array<TableColumnType<any>>}
          dataSource={dataSource}
          {...rest}
        />
      </SortableContext>
    </DndContext>
  );
};
