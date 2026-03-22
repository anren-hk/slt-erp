import { useCallback, useEffect, useState } from 'react';
import { useMutation } from '@slt/net-query';
import {
  omsSaleOrderListDetail,
  type SaleOrderGoodsDetailDTO,
} from '@slt/services';
import { usePrintShipmentContext } from '../../context/PageContext';

export const useSkuInfo = () => {
  const [dataSource, setDataSource] = useState<SaleOrderGoodsDetailDTO[]>([]);

  const { selectedRow } = usePrintShipmentContext();
  const { id } = selectedRow || {};

  const { mutate: querySaleOrderSkuList, isMutating: isLoading } = useMutation(
    omsSaleOrderListDetail,
  );

  const getDataSource = useCallback(
    async (saleOrderId: string) => {
      const params = {
        saleOrderId,
      };
      const res = await querySaleOrderSkuList(params);
      if (res.success && res.data) {
        setDataSource(res.data);
      }
    },
    [querySaleOrderSkuList],
  );

  const onReload = useCallback(() => {
    id && void getDataSource(id);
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
    onReload,
  };
};
