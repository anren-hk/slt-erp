import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import { useMemo } from 'react';
import { NO_GLOBAL_COST_AUTH_TEXT } from '@slt/utils';

type Props = {
  rowKey: string;
  value: string | number | undefined | null;
};

/**
 * 成本权限表格单元格
 * @description 根据行标识和值，判断是否显示成本权限
 */
export const CostAuthTableCell = (props: Props) => {
  const { rowKey, value } = props;
  const { getSharedRevealWhileEditing } = useCostAuthContext();

  const sharedRevealWhileEditing = useMemo(() => {
    return getSharedRevealWhileEditing?.(rowKey);
  }, [getSharedRevealWhileEditing, rowKey]);

  return sharedRevealWhileEditing ? value : NO_GLOBAL_COST_AUTH_TEXT;
};
