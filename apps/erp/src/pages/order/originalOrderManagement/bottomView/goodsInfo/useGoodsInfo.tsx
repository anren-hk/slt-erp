import { useMutation } from '@slt/net-query';
import {
  omsMallOrderListId,
  type MallOrderGoodsListResult,
} from '@slt/services';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOriginalOrderContext } from '../../context/PageContext';

export const useGoodsInfo = () => {
  const [dataSource, setDataSource] = useState<MallOrderGoodsListResult[]>([]);

  const { selectedRow } = useOriginalOrderContext();

  const { id } = selectedRow || {};

  const { mutate: querySaleOrderSkuList, isMutating: isLoading } =
    useMutation(omsMallOrderListId);

  const summaryData = useMemo(() => {
    return [
      {
        key: 'goodsNum',
      },
      {
        key: 'shopDiscountAmount',
        needDecimals: 2,
      },
      {
        key: 'totalAmount',
        needDecimals: 2,
      },
    ];
  }, []);

  const getDataSource = useCallback(
    async (mallOrderId: string) => {
      const params = {
        mallOrderId,
      };
      const res = await querySaleOrderSkuList(params);
      if (res.success && res.data) {
        setDataSource(res.data);
      }
    },
    [querySaleOrderSkuList],
  );

  const onReload = useCallback(() => {
    if (id) {
      void getDataSource(id);
    }
  }, [getDataSource, id]);

  useEffect(() => {
    if (id) {
      void getDataSource(id);
    } else {
      setDataSource([]);
    }
  }, [getDataSource, id]);

  return {
    isLoading,
    dataSource,
    summaryData,
    onReload,
  };
};
