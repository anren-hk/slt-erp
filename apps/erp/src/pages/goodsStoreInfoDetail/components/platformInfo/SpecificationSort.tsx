import { DndContext, type DragEndEvent } from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import {
  Button,
  Flex,
  Modal,
  SwapOutlined,
  Typography,
  type UploadFile,
} from '@slt/base-ui';
import { useCallback, useState } from 'react';
import { CSS } from '@dnd-kit/utilities';

interface Props {
  data: { id: string; label?: string; img?: UploadFile[] }[];
  onSuccess: (
    data: { id: string; label?: string; img?: UploadFile[] }[],
  ) => void;
}

export const SpecificationSort = (props: Props) => {
  const { data, onSuccess } = props;

  const [dataSource, setDataSource] = useState<
    { id: string; label?: string; img?: UploadFile[] }[]
  >([]);

  const handleDragEnd = useCallback(({ active, over }: DragEndEvent) => {
    if (active.id !== over?.id) {
      setDataSource((prevState) => {
        const activeIndex = prevState.findIndex(
          (record) => record.id === active?.id,
        );
        const overIndex = prevState.findIndex(
          (record) => record.id === over?.id,
        );
        return arrayMove([...prevState], activeIndex, overIndex);
      });
    }
  }, []);

  const handleBeforeTrigger = () => {
    setDataSource(data);
    return true;
  };

  const handleOk = (callback: () => void) => {
    onSuccess(dataSource);
    callback();
  };

  return (
    <Modal
      type="edit"
      size="m"
      title="规格排序"
      trigger={
        <Button type="link" disabled={!data.length}>
          规格值排序
          <SwapOutlined className="rotate-90" />
        </Button>
      }
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
    >
      <Flex vertical gap={8} className="h-[200px] overflow-x-hidden">
        <Typography.Text>请拖动进行排序</Typography.Text>
        <Flex gap={8} wrap="wrap">
          <DndContext onDragEnd={handleDragEnd}>
            <SortableContext
              items={dataSource.map((i) => i.id)}
              strategy={rectSortingStrategy}
            >
              {dataSource.map((item) => (
                <SortableItem key={item.id} data={item} />
              ))}
            </SortableContext>
          </DndContext>
        </Flex>
      </Flex>
    </Modal>
  );
};

function SortableItem(props: {
  data: { id: string; label?: string; img?: UploadFile[] };
}) {
  const { data } = props;

  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: data.id });

  const style = {
    transform: transform
      ? CSS.Transform.toString({
          ...transform,
          scaleX: 1,
        })
      : '',
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Button className="max-w-[390px]">
        <Typography.Text
          className="!inline-block w-full"
          ellipsis={{ tooltip: true }}
        >
          {data.label}
        </Typography.Text>
      </Button>
    </div>
  );
}
