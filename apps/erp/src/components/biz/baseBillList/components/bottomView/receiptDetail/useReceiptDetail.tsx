import { useCallback, useEffect, useMemo, useState } from 'react';
import { useMutation } from '@slt/net-query';
import {
  receiveAndPaymentBillQueryBusinessDetail,
  type BusinessBillDTO,
} from '@slt/services';
import { msgWarn } from '@slt/base-ui';
import { useTableExpandSubList } from '@/hooks/bizHooks';
import type { ReceiptDetailProps } from './type';
import { retainNumberTwoDecimal } from '@slt/base-utils';

export const useReceiptDetail = (props: ReceiptDetailProps) => {
  const { billId, searchBillId } = props;

  const [dataSource, setDataSource] = useState<BusinessBillDTO[]>([]);
  const [filteredDataSource, setFilteredDataSource] = useState<
    BusinessBillDTO[]
  >([]);
  const [inputVal, setInputVal] = useState('');

  const receiveAmount = useMemo(() => {
    return filteredDataSource
      .reduce((cur, next) => {
        return cur + retainNumberTwoDecimal(Number(next.receiveAmount));
      }, 0)
      .toFixed(2);
  }, [filteredDataSource]);

  const currentAmount = useMemo(() => {
    return filteredDataSource
      .reduce((cur, next) => {
        return cur + retainNumberTwoDecimal(Number(next.settlementAmount));
      }, 0)
      .toFixed(2);
  }, [filteredDataSource]);

  // 采购订单的对应接口
  const { mutate: queryPurchaseGoodsDetailList, isMutating: isLoading } =
    useMutation(receiveAndPaymentBillQueryBusinessDetail);

  const { expandColumn, onFlatList } = useTableExpandSubList<BusinessBillDTO>({
    rowKey: 'uid',
    dataSource,
    setDataSource,
    setFilteredDataSource,
  });

  const getSearchBillIdList = useCallback(
    (id?: string) => {
      if (id) {
        setInputVal(id);
        const newList = dataSource?.filter((item) => {
          const { businessBillNo = '' } = item;
          return businessBillNo?.toLowerCase().includes(id.toLowerCase());
        });
        setFilteredDataSource(newList);
      }
    },
    [dataSource],
  );

  const getDataSource = useCallback(
    async (billId: string) => {
      const params = {
        id: billId,
      };
      const res = await queryPurchaseGoodsDetailList(params);
      if (res.success && res.data) {
        const newList = onFlatList(res.data) as BusinessBillDTO[];
        setDataSource(newList);
        if (!searchBillId) {
          setFilteredDataSource(newList);
        }
      }
    },
    [onFlatList, queryPurchaseGoodsDetailList, searchBillId],
  );

  const onReset = useCallback(() => {
    setDataSource([]);
    setFilteredDataSource([]);
    setInputVal('');
  }, []);

  useEffect(() => {
    onReset();
    if (billId) {
      void getDataSource(billId);
    }
  }, [billId, getDataSource, onReset, searchBillId]);

  useEffect(() => {
    if (searchBillId) {
      getSearchBillIdList(searchBillId);
    }
  }, [searchBillId, dataSource, getSearchBillIdList]);

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setInputVal(e.target.value);
    },
    [],
  );

  const handleQuery = useCallback(() => {
    if (!billId) {
      msgWarn('请先选择订单');
      return;
    }

    const newList = dataSource?.filter((item) => {
      const { businessBillNo = '' } = item;
      return businessBillNo?.toLowerCase().includes(inputVal.toLowerCase());
    });
    setFilteredDataSource(newList);
  }, [billId, dataSource, inputVal]);

  const handleReset = useCallback(() => {
    setInputVal('');
    setFilteredDataSource(dataSource);
  }, [dataSource]);

  return {
    isLoading,
    inputVal,
    filteredDataSource,
    expandColumn,
    receiveAmount,
    currentAmount,
    onInputChange,
    handleQuery,
    handleReset,
  };
};
