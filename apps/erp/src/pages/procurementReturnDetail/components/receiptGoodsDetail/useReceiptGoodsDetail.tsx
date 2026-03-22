import { useTableExpandSubList } from '@/hooks/bizHooks';
import type { PurchaseBillDetailDTO } from '@/pages/procurementReturnMgmt/types';
import { useMutation } from '@slt/net-query';
import { stockPurchaseBillDetailNoControlCostPageQuery } from '@slt/services';
import { useCallback, useEffect, useMemo } from 'react';
import { getReceiptGoodsColumns } from './receiptGoodsColumns';
import type { ReceiptGoodsDetailProps } from './ReceiptGoodsDetail';
import { parseJSON } from '@slt/base-utils';
import { useOpenTaxRate } from '@/store/system';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

export const useReceiptGoodsDetail = (props: ReceiptGoodsDetailProps) => {
  const { billId, dataSource, setBillGoodsDetailList, ...restProps } = props;

  const openTaxRate = useOpenTaxRate();
  const { costVisible } = useCostAuthContext();
  const { mutate: queryPurchaseGoodsDetailList, isMutating: isLoading } =
    useMutation(stockPurchaseBillDetailNoControlCostPageQuery);

  const setDataSource = useCallback(
    (data: PurchaseBillDetailDTO[]) => {
      setBillGoodsDetailList((prev) => ({
        ...prev,
        [billId]: data,
      }));
    },
    [billId, setBillGoodsDetailList],
  );

  const { expandColumn, tableRowClassName, onFlatList } =
    useTableExpandSubList<PurchaseBillDetailDTO>({
      rowKey: 'uid',
      dataSource: dataSource ?? [],
      setDataSource,
    });

  const getDataSource = useCallback(
    async (billId: string) => {
      const params = {
        page: 1,
        pageSize: 200,
        billId,
        filterCompleteReturn: true,
      };

      const res = await queryPurchaseGoodsDetailList(params);
      if (res.success && res.data) {
        const { list = [] } = res.data;
        // 遍历下商品数据，如果是子商品，判断下最大子商品数量
        const goodsList = list.map((item) => {
          if (item.detailList) {
            // 有子商品数据，则是组合商品
            const ratioArr = item.detailList.map((detail: any) => {
              const { originQuality } = parseJSON<{ originQuality: number }>(
                detail.extJson,
                'object',
              );
              return detail.returnableNum / originQuality;
            });
            item.maxReturnableNum = Math.floor(Math.min(...ratioArr));
          }
          return item;
        });
        const newList = onFlatList(goodsList) as PurchaseBillDetailDTO[];
        setBillGoodsDetailList((prev) => {
          const selected = billId in (prev ?? {});
          return {
            ...prev,
            [billId]: newList.map((item) => ({
              ...item,
              selected,
            })),
          };
        });
      }
    },
    [onFlatList, queryPurchaseGoodsDetailList, setBillGoodsDetailList],
  );

  useEffect(() => {
    if (billId && !((dataSource?.length ?? 0) > 0)) {
      void getDataSource(billId);
    }
  }, [billId, dataSource?.length, getDataSource]);

  const columns = useMemo(() => {
    return getReceiptGoodsColumns({ expandColumn, openTaxRate, costVisible });
  }, [expandColumn, openTaxRate, costVisible]);

  return {
    loading: isLoading,
    dataSource,
    columns,
    tableRowClassName,
    ...restProps,
  };
};
