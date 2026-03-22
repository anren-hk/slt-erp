import { HolderOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useContext } from 'react';
import { RowContext } from './context';

export const DragHandle = ({ disabled }: { disabled: boolean }) => {
  const { setActivatorNodeRef, listeners } = useContext(RowContext);

  if (disabled) {
    return null;
  }

  return (
    <Button
      type="text"
      size="small"
      icon={<HolderOutlined />}
      style={{ cursor: 'move' }}
      ref={setActivatorNodeRef}
      {...listeners}
    />
  );
};
