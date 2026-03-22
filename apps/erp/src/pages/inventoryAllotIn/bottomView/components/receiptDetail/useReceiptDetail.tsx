import { useCallback, useEffect, useState } from 'react';
import type {
  PurchaseBillDetailDTO,
  ReceiptDetailProps,
} from '@/pages/inWarehouseManagement/types';
import { useMutation } from '@slt/net-query';
import { billTransferBillDetailPageQuery } from '@slt/services';
import { msgWarn } from '@slt/base-ui';
import { useTableExpandSubList } from '@/hooks/bizHooks';

export const useReceiptDetail = (props: ReceiptDetailProps) => {
  const { billId } = props;

  const [dataSource, setDataSource] = useState<PurchaseBillDetailDTO[]>([]);
  const [filteredDataSource, setFilteredDataSource] = useState<
    PurchaseBillDetailDTO[]
  >([]);
  const [inputVal, setInputVal] = useState('');

  const { mutate: queryPurchaseGoodsDetailList, isMutating: isLoading } =
    useMutation(billTransferBillDetailPageQuery);

  const { expandColumn, tableRowClassName, onFlatList } =
    useTableExpandSubList<PurchaseBillDetailDTO>({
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
      const res = await queryPurchaseGoodsDetailList(params);
      if (res.success && res.data) {
        const { list = [] } = res.data;
        const newList = onFlatList(list) as PurchaseBillDetailDTO[];
        setDataSource(newList);
        setFilteredDataSource(newList);
      }
    },
    [onFlatList, queryPurchaseGoodsDetailList],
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
      msgWarn('请先选择采购入库单');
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
