import { useCallback, useRef } from 'react';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicBatchDeleteSpecialPrice,
  type BasicSpecialPriceListDTO,
} from '@slt/services';

export const useSpecialPriceList = () => {
  const tableRef = useRef<BizTableRef<BasicSpecialPriceListDTO>>(null);

  const { mutate: batchDeleteSpecialPrice } = useMutation(
    basicBatchDeleteSpecialPrice,
  );

  const onReload = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  return {
    tableRef,
    onReload,
    batchDeleteSpecialPrice,
  };
};
