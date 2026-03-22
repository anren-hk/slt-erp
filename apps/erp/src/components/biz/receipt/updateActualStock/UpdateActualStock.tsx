import { LinkButton } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useCallback } from 'react';

type Props<T> = {
  /**更新结果函数 */
  updateActualStock: () => void;
};

// 采购单据更新实际库存
export const UpdateActualStock = <T extends CommonRecord>(props: Props<T>) => {
  const { updateActualStock } = props;

  const handleUpdateActualStock = useCallback(() => {
    updateActualStock?.();
  }, [updateActualStock]);

  return (
    <LinkButton sceneType="reload" onClick={handleUpdateActualStock}>
      更新实际库存
    </LinkButton>
  );
};
