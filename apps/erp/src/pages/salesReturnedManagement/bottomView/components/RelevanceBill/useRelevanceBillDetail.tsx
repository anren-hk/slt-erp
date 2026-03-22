import { useCallback, useEffect, useState } from 'react';
import { useMutation } from '@slt/net-query';
import type { RelevanceBillProps } from '@/pages/outWarehouseManagement/types';
import type { SalesReturnConnectBill } from '@slt/services';
import { billSalesReturnConnectBillQuery } from '@slt/services';
import { msgWarn } from '@slt/base-ui';
import { useTableExpandSubList } from '@/hooks/bizHooks';

export const useRelevanceBillDetail = (props: RelevanceBillProps) => {
  const { billId } = props;

  const [dataSource, setDataSource] = useState<SalesReturnConnectBill[]>([]);
  const [filteredDataSource, setFilteredDataSource] = useState<
    SalesReturnConnectBill[]
  >([]);
  const [inputVal, setInputVal] = useState('');

  const { mutate: querySaleReturnConnectDetailList, isMutating: isLoading } =
    useMutation(billSalesReturnConnectBillQuery);

  const { expandColumn, tableRowClassName, onFlatList } =
    useTableExpandSubList<SalesReturnConnectBill>({
      rowKey: 'uid',
      dataSource,
      setDataSource,
      setFilteredDataSource,
    });

  const getDataSource = useCallback(
    async (billId: string) => {
      const params = {
        billId,
      };
      const res = await querySaleReturnConnectDetailList(params);
      if (res.success && res.data) {
        setDataSource(res.data);
        setFilteredDataSource(res.data);
      }
    },
    [querySaleReturnConnectDetailList],
  );

  const onReset = useCallback(() => {
    setDataSource([]);
    setFilteredDataSource([]);
    setInputVal('');
  }, []);

  useEffect(() => {
    onReset();
    if (billId) {
      getDataSource(billId);
    }
  }, [billId, getDataSource, onReset]);

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setInputVal(e.target.value);
    },
    [],
  );

  const handleQuery = useCallback(() => {
    if (!billId) {
      msgWarn('请先选择销售退货单');
      return;
    }

    const newList = dataSource;
    setFilteredDataSource(newList);
  }, [billId, dataSource]);

  const handleReset = useCallback(() => {
    setInputVal('');
    setFilteredDataSource(dataSource);
  }, [dataSource]);

  return {
    ...props,
    isLoading,
    inputVal,
    filteredDataSource,
    expandColumn,
    tableRowClassName,
    onInputChange,
    handleQuery,
    handleReset,
  };
};
