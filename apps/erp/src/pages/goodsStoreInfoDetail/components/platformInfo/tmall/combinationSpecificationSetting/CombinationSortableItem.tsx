import { Button, DeleteOutlined, Form, HolderOutlined } from '@slt/base-ui';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { PropsWithChildren } from 'react';

interface Props {
  uid: string;
  onDelete: () => void;
}

export const CombinationSortableItem = (props: PropsWithChildren<Props>) => {
  const { uid, children, onDelete } = props;

  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id: uid,
    });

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
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-[16px]"
    >
      {children}
      <div className="flex items-center">
        <div
          {...attributes}
          {...listeners}
          tabIndex={-1}
          className="focus-visible:outline-none"
        >
          <Button type="text" icon={<HolderOutlined />} />
        </div>
        <Button type="text" icon={<DeleteOutlined />} onClick={onDelete} />
      </div>
    </div>
  );
};
