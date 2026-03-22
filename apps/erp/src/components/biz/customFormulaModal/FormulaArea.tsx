import { DndContext, type DragEndEvent } from '@dnd-kit/core';
import { restrictToParentElement } from '@dnd-kit/modifiers';
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
} from '@dnd-kit/sortable';
import { CloseCircleFilled, Flex } from '@slt/base-ui';
import { SortableItem } from './SortableItem';
import { useCallback } from 'react';
import type { FormulaItem } from './type';

interface Props {
  value?: FormulaItem[];
  onChange?: (value: FormulaItem[]) => void;
}

export const FormulaArea = (props: Props) => {
  const { value = [], onChange } = props;

  const handleDragEnd = useCallback(
    ({ active, over }: DragEndEvent) => {
      if (active.id !== over?.id) {
        const activeIndex = value.findIndex(
          (record) => record.uid === active?.id,
        );
        const overIndex = value.findIndex((record) => record.uid === over?.id);
        const newList = arrayMove([...value], activeIndex, overIndex);

        onChange?.(newList);
      }
    },
    [value, onChange],
  );

  const handleDeleteAll = () => {
    onChange?.([]);
  };

  return (
    <div className="relative h-[100px] overflow-y-auto border border-solid border-border-secondary">
      <DndContext
        modifiers={[restrictToParentElement]}
        onDragEnd={handleDragEnd}
      >
        <Flex gap={4} wrap="wrap" className="p-sm">
          <SortableContext
            items={value.map((i) => i.uid)}
            strategy={rectSortingStrategy}
          >
            {value.map((item) => (
              <SortableItem key={item.uid} data={item} />
            ))}
          </SortableContext>
        </Flex>
      </DndContext>
      {value.length ? (
        <CloseCircleFilled
          className="absolute bottom-xs right-xs cursor-pointer text-[16px] text-black/25"
          onClick={handleDeleteAll}
        />
      ) : null}
    </div>
  );
};
