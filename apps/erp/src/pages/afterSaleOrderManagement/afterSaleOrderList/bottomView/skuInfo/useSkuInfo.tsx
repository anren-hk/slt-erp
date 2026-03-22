import { useCallback, useEffect, useState } from 'react';
import { useMutation } from '@slt/net-query';
import {
  omsAfterSalesDetailGoodsReceiveNum,
  omsAfterSalesBillListDetailGoodsQuery,
  type AfterSaleOrderCreateUpdateDetailRequest,
  type SaleOrderDetailRequest,
  omsAfterSalesDetailGoodsDetail,
} from '@slt/services';
import { useOrderContext } from '../../context/PageContext';

import { useDetailAddGoods } from '@/pages/orderDetails/components/useSaleDetailGoodsLogics';
export const useSkuInfo = () => {
  const [dataSource, setDataSource] = useState<
    AfterSaleOrderCreateUpdateDetailRequest[] | []
  >([]);

  const { selectedRow } = useOrderContext();
  const { id } = selectedRow || {};
  const { mutate: querySaleOrderSkuList, isMutating: isLoading } = useMutation(
    omsAfterSalesBillListDetailGoodsQuery,
  );
  const { mutate: afterSalesDetailGoodsReceiveNum } = useMutation(
    omsAfterSalesDetailGoodsReceiveNum,
  );
  const { mutate: onChangeAmount } = useMutation(
    omsAfterSalesDetailGoodsDetail,
  );
  const getDataSource = useCallback(
    async (saleOrderId: string) => {
      const params = {
        afterSaleOrderId: saleOrderId,
      };
      const res = await querySaleOrderSkuList(params);
      if (res.success && res.data) {
        setDataSource(res.data ?? []);
      }
    },
    [querySaleOrderSkuList],
  );

  const onReload = useCallback(() => {
    id && getDataSource(id);
  }, [getDataSource, id]);

  useEffect(() => {
    if (id) {
      getDataSource(id);
    } else {
      setDataSource([]);
    }
  }, [getDataSource, id]);

  const { onDeleteGoodsInfo, onChangeDetailGoods } = useDetailAddGoods({
    id: id || '',
    onReload,
    value: dataSource as SaleOrderDetailRequest[],
  });
  //修改商品信息
  const onChangeGoodsInfo = useCallback(
    async (
      e: React.FocusEvent<HTMLInputElement>,
      currentRow: AfterSaleOrderCreateUpdateDetailRequest,
    ) => {
      if (!currentRow?.id) {
        return;
      }

      const { value: inputValue, id: rowID } = e.target;
      const newValue = inputValue.replace(/[^\d.]/g, '');
      const currentData = dataSource?.find((el) => el?.id === currentRow?.id);
      if (Number(newValue) === currentData?.[rowID] || !currentData) {
        return;
      }

      if (rowID === 'receiveRealNum') {
        const res = await afterSalesDetailGoodsReceiveNum({
          afterSaleOrderIdList: [id!],
          afterSaleOrderDetailIdList: [currentRow.id],
          receiveRealNum: Number(newValue),
        });
        if (res.success) {
          onReload?.();
        }
      }
      if (rowID === 'amount') {
        const res = await onChangeAmount({
          afterSaleOrderIdList: [id!],
          afterSaleOrderDetailIdList: [currentRow.id],
          amount: Number(newValue),
        });
        if (res.success) {
          onReload?.();
        }
      }
    },
    [onReload, dataSource, afterSalesDetailGoodsReceiveNum, id, onChangeAmount],
  );
  return {
    isLoading,
    dataSource,
    onDeleteGoodsInfo,
    onChangeDetailGoods,
    onChangeGoodsInfo,
    onReload,
    selectedRow,
  };
};
