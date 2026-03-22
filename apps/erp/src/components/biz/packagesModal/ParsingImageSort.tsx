import {
  CloseCircleFilled,
  Flex,
  Image,
  PlusOutlined,
  Typography,
} from '@slt/base-ui';
import {
  DndContext,
  MouseSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { useCallback } from 'react';
import { CSS } from '@dnd-kit/utilities';
import type { ParsingImage } from './type';
// eslint-disable-next-line import/no-cycle
import { SelectCurrentPackageModal } from './SelectCurrentPackageModal';

interface Props {
  /**
   * 已关联素材包
   */
  relatedPackage: {
    id: string;
    name: string;
  };
  type: 'mainImage' | 'detailImage';
  maxCount: number;
  value: ParsingImage[];
  onChange: (value: ParsingImage[]) => void;
}

export const ParsingImageSort = (props: Props) => {
  const { relatedPackage, type, maxCount, value, onChange } = props;

  const handleDragEnd = useCallback(
    ({ active, over }: DragEndEvent) => {
      if (active.id !== over?.id) {
        const activeIndex = value.findIndex(
          (record) => record.id === active?.id,
        );
        const overIndex = value.findIndex((record) => record.id === over?.id);

        const newData = arrayMove([...value], activeIndex, overIndex);

        onChange(newData);
      }
    },
    [value, onChange],
  );

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 10, // 移动超过 10px 才触发拖拽
      },
    }),
  );

  const handleRemove = useCallback(
    (id: string) => {
      onChange(value.filter((i) => i.id !== id));
    },
    [value, onChange],
  );

  return (
    <Flex gap={12} wrap="wrap">
      <DndContext
        sensors={sensors}
        autoScroll={{
          threshold: {
            x: 0,
            y: 0.2,
          },
          acceleration: 3,
          interval: 10,
        }}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={value.map((i) => i.id)}
          strategy={rectSortingStrategy}
        >
          {value.map((item) => (
            <SortableItem key={item.id} data={item} onRemove={handleRemove} />
          ))}
        </SortableContext>

        <SelectCurrentPackageModal
          type={type}
          maxCount={maxCount}
          relatedPackage={relatedPackage}
          trigger={
            <Flex
              vertical
              gap={8}
              justify="center"
              align="center"
              className="h-[84px] w-[84px] cursor-pointer items-center justify-center rounded-sm border border-dashed border-border bg-fill-tertiary"
            >
              <PlusOutlined />
              <Typography.Text>从素材包添加</Typography.Text>
            </Flex>
          }
          onSelectSuccess={(data) => {
            onChange([...data]);
          }}
          defaultSelectedKeys={value.map((i) => ({
            key: i.id,
            ...i,
          }))}
        />
      </DndContext>
    </Flex>
  );
};

function SortableItem(props: {
  data: { id: string; url: string };
  onRemove: (id: string) => void;
}) {
  const { data, onRemove } = props;

  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: data.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Flex className="relative h-[84px] w-[84px] cursor-move rounded-sm border border-solid border-border bg-white p-xs">
        <Image width="100%" height="100%" src={data.url} />
        <CloseCircleFilled
          style={{
            fontSize: 20,
          }}
          className="absolute right-[-8px] top-[-8px] z-10 cursor-pointer text-error"
          onClick={() => onRemove(data.id)}
        />
      </Flex>
    </div>
  );
}
