import { useTableExpandSubList } from '@/hooks/bizHooks';
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
import { Modal } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { net } from '@slt/net';
import { billQuerySaleGoodsDetailList } from '@slt/services';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getConfig } from './config';
import type {
  DataSourceType,
  SelectionType,
  UseSelectBillModalProps,
  UseSelectBillModalResult,
} from './useSelectBillModal.types';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

export const useSelectBillModal = (
  props: UseSelectBillModalProps,
): UseSelectBillModalResult => {
  const { costVisible } = useCostAuthContext();

  const defaultConfig = useMemo(() => {
    return getConfig({
      billType: props.billType,
      searchParams: props.searchParams || [],
      costVisible,
    });
  }, [costVisible, props.billType, props.searchParams]);

  const mergedMainOptions = useMemo(
    () => ({
      ...defaultConfig.mainTableOptions,
      extraParams: {
        ...(defaultConfig.mainTableOptions?.extraParams || {}),
      },
    }),
    [defaultConfig.mainTableOptions],
  );

  const mergedSubOptions = useMemo(
    () => ({
      ...defaultConfig.subTableOptions,
      extraParams: {
        ...defaultConfig.subTableOptions.extraParams,
      },
    }),
    [defaultConfig.subTableOptions],
  );

  // State management
  const [goodsDataSource, setGoodsDataSource] = useState<SaleBillDetailDTO[]>(
    [],
  );
  const [filteredDataSource, setFilteredDataSource] = useState<
    SaleBillDetailDTO[]
  >([]);
  /***选中商品的key */
  const [selectGoods, setSelectGoods] = useState<string[]>([]);
  /***选中主表的key */
  const [selectedBillRowKeys, setSelectedBillRowKeys] = useState<string[]>([]);
  /***选中主表的行 */
  const [selectedBillRows, setSelectedBillRows] = useState<CommonRecord[]>([]);
  /***选中主表的行 */
  const [selectedBillRow, setSelectedBillRow] = useState<CommonRecord>();
  /***所有主表数据 */
  const [allBillDatasource, setAllBillDataSource] = useState<CommonRecord[]>(
    [],
  );
  /***是否加载中 */
  const [isLoading, setIsLoading] = useState(false);

  // Computed values
  const selectBillRows = useMemo(
    () =>
      allBillDatasource.filter((el) => selectedBillRowKeys.includes(el.id)) ||
      [],
    [allBillDatasource, selectedBillRowKeys],
  );

  // Table expansion setup
  const { expandColumn, tableRowClassName, onFlatList } = useTableExpandSubList<
    CommonRecord & SaleBillDetailDTO
  >({
    rowKey: 'uid',
    dataSource: filteredDataSource,
    setDataSource: setFilteredDataSource,
  }) as any;

  // 商品信息获取
  const getDataSource = useCallback(
    async (billId: string, type: DataSourceType) => {
      if (!billId) {
        return;
      }

      const hasLoaded = goodsDataSource.find((item) => item.billId === billId);
      if (hasLoaded) {
        if (
          mergedMainOptions.rowSelectionType === 'radio' ||
          type === 'click'
        ) {
          setFilteredDataSource(
            goodsDataSource.filter((el) => el.billId === billId),
          );
        }

        return;
      }

      setIsLoading(true);
      try {
        const request =
          mergedSubOptions.request || billQuerySaleGoodsDetailList;
        const res = await net.fetch(
          request({
            page: 1,
            pageSize: 2000,
            billId,
            ...mergedSubOptions.extraParams,
          }),
        );

        if (res.success && res.data?.list) {
          const dealList = onFlatList(res.data?.list) as SaleBillDetailDTO[];
          const newList = dealList?.map((el: any) => ({
            billId: billId,
            ...el,
          })) as any;
          setGoodsDataSource([...goodsDataSource, ...newList]);
          /***检查选中项 */
          if (type === 'check') {
            const newGoods = newList.map((el: any) => el.uid.toString());
            if (mergedMainOptions.rowSelectionType === 'radio') {
              setSelectGoods(newGoods);
            } else {
              setSelectGoods((prev) => [...prev, ...newGoods]);
            }
          }

          setFilteredDataSource(newList);
        }
      } catch (error) {
        console.error('Failed to fetch goods data:', error);
      } finally {
        setIsLoading(false);
      }
    },
    [
      goodsDataSource,
      mergedMainOptions.rowSelectionType,
      onFlatList,
      setSelectGoods,
      mergedSubOptions.extraParams,
      mergedSubOptions.request,
    ],
  );

  /***获取主表数据后 */
  const beforeListData = useCallback(
    (dataSource: CommonRecord[], res: CommonRecord) => {
      const { list = [] } = res;

      if (list.length === 0) {
        setFilteredDataSource([]);
        return dataSource;
      }

      const rowKey = mergedMainOptions.rowKey || 'id';
      if (selectedBillRowKeys.length > 0) {
        const currentRow = list.find(
          (item: CommonRecord) =>
            item[rowKey] ===
            (selectedBillRow?.[0]?.[rowKey] || selectedBillRow?.[rowKey] || ''),
        );
        if (currentRow) {
          setSelectedBillRow(currentRow);
          getDataSource(currentRow[rowKey], 'click');
        }
      } else if (list.length) {
        setSelectedBillRow(list[0]);
        getDataSource(list[0][rowKey], 'click');
      }

      setAllBillDataSource((prevDataSource) => {
        const existingIds = new Set(prevDataSource.map((item) => item.id));
        const newItems = dataSource.filter((item) => !existingIds.has(item.id));
        return [...prevDataSource, ...newItems];
      });

      return dataSource;
    },
    [
      selectedBillRowKeys,
      mergedMainOptions.rowKey,
      selectedBillRow,
      getDataSource,
    ],
  );

  /***主表选中行项 */
  const handleBillSelection = useCallback(
    (record: CommonRecord, type: 'selected' | 'cancel') => {
      const isBatch = mergedMainOptions.rowSelectionType === 'checkbox';
      const billGoods = goodsDataSource
        .filter((el) => el.billId === record.id)
        .map((e) => e.uid.toString());
      if (type === 'selected') {
        const hasLoadGoods = goodsDataSource.some(
          (el) => el.billId === record.id,
        );
        if (hasLoadGoods) {
          setSelectGoods((prev) =>
            isBatch ? [...prev, ...billGoods] : billGoods,
          );
          setFilteredDataSource(
            goodsDataSource.filter((el) => el.billId === record.id),
          );
        } else {
          getDataSource(record.id, 'check');
        }
      } else {
        setSelectGoods((prev) => prev.filter((id) => !billGoods.includes(id)));
        getDataSource(record.id, 'click');
      }
    },
    [goodsDataSource, mergedMainOptions.rowSelectionType, getDataSource],
  );

  const handleGoodsSelection = useCallback(
    (record: CommonRecord, type: SelectionType) => {
      /***更新主表选择 */
      const updateBillSelection = (shouldSelect: boolean) => {
        if (shouldSelect && !selectedBillRowKeys.includes(record.billId)) {
          setSelectedBillRowKeys((prev) => [...prev, record.billId]);
        } else if (!shouldSelect) {
          const hasOtherSelectedGoods = goodsDataSource
            .filter((el) => el.billId === record.billId)
            .some((el) => selectGoods.includes(el.uid.toString()));

          if (!hasOtherSelectedGoods) {
            setSelectedBillRowKeys((prev) =>
              prev.filter((key) => key !== record.billId),
            );
          }
        }
      };

      const handleBomSelection = (shouldSelect: boolean) => {
        if (!record.isBom) {
          return [];
        }

        return goodsDataSource
          .filter((el) => el?.parent_uid === record.uid)
          .map((e) => e.uid.toString());
      };

      switch (type) {
        case 'selected': {
          const childGoods = handleBomSelection(true);
          setSelectGoods((prev) => [
            ...prev,
            record.uid.toString(),
            ...childGoods,
          ]);
          updateBillSelection(true);
          getDataSource(record.billId, 'click');
          break;
        }
        case 'cancel': {
          const childGoods = handleBomSelection(false);
          setSelectGoods((prev) => {
            const newSelectGoods = prev.filter(
              (id) => id !== record.uid.toString() && !childGoods.includes(id),
            );
            // 检查订单下是否还有选中的商品
            const hasOtherSelectedGoods = goodsDataSource
              .filter((el) => el.billId === record.billId)
              .some((el) => newSelectGoods.includes(el.uid.toString()));

            if (!hasOtherSelectedGoods) {
              setSelectedBillRowKeys((prev) =>
                prev.filter((key) => key !== record.billId),
              );
              setSelectedBillRows((prev) =>
                prev.filter((row) => row.id !== record.billId),
              );
            }
            return newSelectGoods;
          });
          break;
        }
        case 'selectedAll': {
          const billGoods = goodsDataSource
            .filter((el) => el.billId === record.billId)
            .map((e) => e.uid.toString());
          setSelectGoods((prev) => [...prev, ...billGoods]);
          updateBillSelection(true);
          break;
        }
        case 'cancelAll': {
          const billGoods = goodsDataSource
            .filter((el) => el.billId === record.billId)
            .map((e) => e.uid.toString());
          setSelectGoods((prev) => {
            const newSelectGoods = prev.filter((id) => !billGoods.includes(id));
            // 检查订单下是否还有选中的商品
            const hasOtherSelectedGoods = goodsDataSource
              .filter((el) => el.billId === record.billId)
              .some((el) => newSelectGoods.includes(el.uid.toString()));

            if (!hasOtherSelectedGoods) {
              setSelectedBillRowKeys((prev) =>
                prev.filter((key) => key !== record.billId),
              );
              setSelectedBillRows((prev) =>
                prev.filter((row) => row.id !== record.billId),
              );
            }
            return newSelectGoods;
          });
          break;
        }
      }
    },
    [goodsDataSource, selectGoods, selectedBillRowKeys, getDataSource],
  );

  const onReset = useCallback(() => {
    setFilteredDataSource([]);
  }, []);

  /***点击订单行项 */
  const onRowClick = useCallback(
    (billRecord: CommonRecord) => {
      setSelectedBillRow(billRecord);
      if (mergedMainOptions.rowSelectionType === 'checkbox') {
        getDataSource(billRecord.id, 'click');
      }
    },
    [getDataSource, mergedMainOptions.rowSelectionType],
  );

  /***搜索参数 */
  const beforeSearchData = useCallback(
    (params: CommonRecord) => {
      return {
        ...(defaultConfig?.mainTableOptions?.search?.initialValues || {}),
        ...params,
      };
    },
    [defaultConfig?.mainTableOptions?.search?.initialValues],
  );

  const checkSelectedBillRows = useCallback(
    (selectBillRows: CommonRecord[], cb: () => void) => {
      if (selectBillRows.length === 0) {
        return;
      }

      const validationFields =
        defaultConfig.mainTableOptions?.validationFields || [];
      if (validationFields.length === 0) {
        cb();
        return;
      }

      // 收集所有需要校验的字段值
      const fieldValues: Record<string, Set<any>> = {};
      validationFields.forEach(({ field }) => {
        fieldValues[field] = new Set();
      });

      // 收集每个单据的字段值
      selectBillRows.forEach((bill) => {
        validationFields.forEach(({ field }) => {
          fieldValues[field].add(bill[field]);
        });
      });

      // 检查哪些字段有不一致的值
      const mismatchFields = validationFields.filter(
        ({ field }) => fieldValues[field].size > 1,
      );

      if (mismatchFields.length > 0) {
        Modal.confirm({
          title: '请选择相同信息的单据',
          content: (
            <>
              {mismatchFields.map(({ label }, index) => (
                <p key={index}>{`${index + 1}、所选单据的${label}不一致`}</p>
              ))}
            </>
          ),
          onOk: defaultConfig.mainTableOptions?.validateContinue
            ? () => {
                cb();
              }
            : () => false,
        });
      } else {
        cb();
      }
    },
    [
      defaultConfig.mainTableOptions?.validationFields,
      defaultConfig.mainTableOptions?.validateContinue,
    ],
  );

  useEffect(() => {
    if (defaultConfig?.mainTableOptions?.defaultCheckedKeys?.length) {
      setSelectedBillRowKeys(defaultConfig.mainTableOptions.defaultCheckedKeys);
      getDataSource(
        defaultConfig.mainTableOptions.defaultCheckedKeys[0],
        'click',
      );
    }
    if (defaultConfig?.subTableOptions?.defaultCheckedKeys?.length) {
      setSelectGoods(defaultConfig.subTableOptions.defaultCheckedKeys);
    }
  }, [
    defaultConfig?.mainTableOptions?.defaultCheckedKeys,
    defaultConfig?.subTableOptions?.defaultCheckedKeys,
    getDataSource,
  ]);

  const handleAfterClose = useCallback(() => {
    setSelectedBillRowKeys([]);
    setSelectedBillRows([]);
    setSelectedBillRow(undefined);
    setGoodsDataSource([]);
    setFilteredDataSource([]);
    setSelectGoods([]);
  }, []);

  return {
    // 状态
    goodsDataSource,
    filteredDataSource,
    selectGoods,
    selectedBillRowKeys,
    selectedBillRows,
    allBillDatasource,
    isLoading,

    // 方法
    setSelectedBillRows,
    setSelectedBillRowKeys,
    setSelectedBillRowsTrigger: handleBillSelection,
    setSelectGoodsTrigger: handleGoodsSelection,
    onRowClick,
    onReset,
    checkSelectedBillRows,
    setSelectGoods,

    // 其他
    beforeSearchData,
    beforeListData,
    handleAfterClose,
    expandColumn,
    tableRowClassName,
    selectBillRows,
    defaultConfig,
    searchParams: props.searchParams || [],
  };
};
