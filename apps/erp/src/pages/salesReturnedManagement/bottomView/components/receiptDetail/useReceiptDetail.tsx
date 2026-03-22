import { useCallback, useEffect, useState } from 'react';
import { useMutation } from '@slt/net-query';
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
import { billQuerySaleGoodsDetailList } from '@slt/services';
import { msgWarn } from '@slt/base-ui';
import { useTableExpandSubList } from '@/hooks/bizHooks';

export const useReceiptDetail = (props: {
  billId?: string;
  refresh?: boolean;
}) => {
  const { billId, refresh } = props;

  const [dataSource, setDataSource] = useState<SaleBillDetailDTO[]>([]);
  const [filteredDataSource, setFilteredDataSource] = useState<
    SaleBillDetailDTO[]
  >([]);
  const [inputVal, setInputVal] = useState('');

  const { mutate: querySaleGoodsDetailList, isMutating: isLoading } =
    useMutation(billQuerySaleGoodsDetailList);
  const { expandColumn, onFlatList } = useTableExpandSubList<SaleBillDetailDTO>(
    {
      rowKey: 'uid',
      dataSource: dataSource,
      setFilteredDataSource: setFilteredDataSource,
      setDataSource: setDataSource,
    },
  );

  const getDataSource = useCallback(
    async (billId: string) => {
      const params = {
        page: 1,
        pageSize: 2000,
        billId,
      };
      const res = await querySaleGoodsDetailList(params);
      if (res.success && res.data) {
        const { list = [] } = res.data;
        const newList = onFlatList(list) as SaleBillDetailDTO[];
        setDataSource(newList);
        setFilteredDataSource(newList);
      }
    },
    [onFlatList, querySaleGoodsDetailList],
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
  }, [billId, getDataSource, onReset, refresh]);

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setInputVal(e.target.value);
    },
    [],
  );

  const handleQuery = useCallback(() => {
    if (!billId) {
      msgWarn('请先选择销售出库单');
      return;
    }

    const newList = dataSource?.filter((item) => {
      const {
        goodsName = '',
        goodsCode = '',
        skuName = '',
        skuCode = '',
      } = item;
      return (
        goodsName?.toLowerCase().includes(inputVal.toLowerCase()) ||
        goodsCode?.toLowerCase().includes(inputVal.toLowerCase()) ||
        skuName?.toLowerCase().includes(inputVal.toLowerCase()) ||
        skuCode?.toLowerCase().includes(inputVal.toLowerCase())
      );
    });
    setFilteredDataSource(newList);
  }, [billId, dataSource, inputVal]);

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
    onInputChange,
    handleQuery,
    handleReset,
  };
};
