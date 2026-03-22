import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PurchaseBillDetailDTO } from '@/pages/inWarehouseManagement/types';
import { useMutation } from '@slt/net-query';
import { billQueryPurchaseGoodsDetailList } from '@slt/services';
import { msgWarn } from '@slt/base-ui';
import { useTableExpandSubList } from '@/hooks/bizHooks';

export const useReceiptDetail = (props: {
  billId?: string;
  refresh?: boolean;
}) => {
  const { billId, refresh } = props;

  const [dataSource, setDataSource] = useState<PurchaseBillDetailDTO[]>([]);
  const [filteredDataSource, setFilteredDataSource] = useState<
    PurchaseBillDetailDTO[]
  >([]);
  const [inputVal, setInputVal] = useState('');

  const { mutate: queryPurchaseGoodsDetailList, isMutating: isLoading } =
    useMutation(billQueryPurchaseGoodsDetailList);

  const { expandColumn, onFlatList } =
    useTableExpandSubList<PurchaseBillDetailDTO>({
      rowKey: 'uid',
      dataSource,
      setDataSource,
      setFilteredDataSource,
    });

  // 创建一个索引以提高过滤性能
  const searchableDataSource = useMemo(() => {
    return dataSource.map((item) => ({
      ...item,
      searchText: [item.goodsName, item.goodsCode, item.skuName, item.skuCode]
        .filter(Boolean)
        .map((str) => String(str).toLowerCase())
        .join(' '),
    }));
  }, [dataSource]);

  const getDataSource = useCallback(
    async (billId: string) => {
      const params = {
        page: 1,
        pageSize: 2000,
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
  }, [billId, getDataSource, onReset, refresh]);

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setInputVal(e.target.value);
    },
    [],
  );

  // 优化过滤逻辑
  const handleQuery = useCallback(() => {
    if (!billId) {
      msgWarn('请先选择采购入库单');
      return;
    }

    if (!inputVal.trim()) {
      // 如果输入为空，显示所有数据
      setFilteredDataSource(dataSource);
      return;
    }

    const lowerCaseInput = inputVal.toLowerCase();

    // 使用 requestAnimationFrame 防止阻塞主线程
    requestAnimationFrame(() => {
      // 使用优化后的数据源进行过滤
      const newList = searchableDataSource.filter((item) =>
        item.searchText.includes(lowerCaseInput),
      );

      setFilteredDataSource(newList);
    });
  }, [billId, searchableDataSource, inputVal, dataSource]);

  const handleReset = useCallback(() => {
    setInputVal('');
    setFilteredDataSource(dataSource);
  }, [dataSource]);

  return {
    isLoading,
    inputVal,
    filteredDataSource,
    expandColumn,
    onInputChange,
    handleQuery,
    handleReset,
  };
};
