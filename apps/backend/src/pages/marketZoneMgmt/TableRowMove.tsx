import { Typography } from '@slt/base-ui';
import { useMemo } from 'react';

export type TableRowMoveProps = {
  opt: 'up' | 'down' | 'top';
  canMove: boolean;
  onClick: () => void;
};

/**
 * @description 列表移动
 * @author anye
 * @date 2024-12-17
 */
export const TableRowMove = (props: TableRowMoveProps) => {
  const { opt, canMove, onClick } = props;

  const labelText = useMemo(() => {
    switch (opt) {
      case 'top': {
        return '置顶';
      }
      case 'up': {
        return '上移';
      }
      case 'down': {
        return '下移';
      }
    }
  }, [opt]);

  return (
    <Typography.Link
      className="select-none"
      onClick={() => {
        if (canMove) {
          onClick();
        }
      }}
      disabled={!canMove}
    >
      {labelText}
    </Typography.Link>
  );
};
