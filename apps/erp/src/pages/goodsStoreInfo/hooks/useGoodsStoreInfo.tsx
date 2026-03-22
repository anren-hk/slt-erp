import { useCallback, useMemo } from 'react';
import { useQueryColumns } from './useQueryColumns';
import type { GoodsStoreInfoType } from '../type';
import { useToolbar } from './useToolbar';
import { Flex } from '@slt/base-ui';
import { useColumns } from './useColumns';
import {
  useNavigateTabSearchParams,
  useSegmentedValue,
} from '@/hooks/bizHooks';

export const useGoodsStoreInfo = () => {
  const { segmentedValue: type, onSegmentedValueChange } =
    useSegmentedValue<GoodsStoreInfoType>({
      module: 'goodsStoreInfo',
      initValue: 'material',
    });

  const tableId = useMemo(() => `1730539537130-${type}`, [type]);

  const { tableRef, form } = useNavigateTabSearchParams();

  const handleTypeChange = useCallback(
    (value: GoodsStoreInfoType) => {
      onSegmentedValueChange(value);
      tableRef.current?.setSelectedRows([]);
    },
    [tableRef, onSegmentedValueChange],
  );

  const { specificationQueryColumns, materialQueryColumns } = useQueryColumns({
    value: type,
    onChange: handleTypeChange,
  });

  const { materialColumns, specificationColumns } = useColumns();

  const { materialLeftToolbar, specificationLeftToolbar } = useToolbar({
    type,
  });

  const queryColumns = useMemo(
    () =>
      type === 'material' ? materialQueryColumns : specificationQueryColumns,
    [materialQueryColumns, specificationQueryColumns, type],
  );

  const tableColumns = useMemo(
    () => (type === 'material' ? materialColumns : specificationColumns),
    [materialColumns, specificationColumns, type],
  );

  const leftToolbar = useMemo(
    () =>
      type === 'material' ? materialLeftToolbar : specificationLeftToolbar,
    [materialLeftToolbar, specificationLeftToolbar, type],
  );

  const toolbar = useMemo(() => {
    return {
      left: <Flex gap={8}>{leftToolbar}</Flex>,
    };
  }, [leftToolbar]);

  return { type, tableId, queryColumns, tableColumns, toolbar, form };
};
