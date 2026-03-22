import { useSortable } from '@dnd-kit/sortable';
import type { UploadFile } from '@slt/upload-core';
import { CSS } from '@dnd-kit/utilities';
import { type PropsWithChildren } from 'react';

export const SortableItem = (
  props: PropsWithChildren<{ disabled: boolean; file: UploadFile }>,
) => {
  const { file, disabled, children } = props;

  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id: file.uid,
      disabled,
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
      {...attributes}
      {...listeners}
      tabIndex={-1}
      className="focus-visible:outline-none"
    >
      {children}
    </div>
  );
};
