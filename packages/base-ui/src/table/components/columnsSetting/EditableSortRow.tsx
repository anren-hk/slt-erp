import { Form } from 'antd';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useMemo } from 'react';
import type { RowContextProps } from './context';
import { EditableContext, RowContext } from './context';

interface EditableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  index: number;
  'data-row-key': string;
}

export const EditableSortRow: React.FC<EditableRowProps> = (props) => {
  const { index: _index, ...restProps } = props;

  const [form] = Form.useForm();

  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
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
    <Form form={form} component={false}>
      <EditableContext.Provider value={form}>
        <RowContext.Provider value={contextValue}>
          <tr {...restProps} ref={setNodeRef} style={style} {...attributes} />
        </RowContext.Provider>
      </EditableContext.Provider>
    </Form>
  );
};
