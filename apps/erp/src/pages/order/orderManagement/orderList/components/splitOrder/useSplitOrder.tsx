import { useCallback, useMemo, useState } from 'react';
import { cloneDeep, isEmpty } from 'lodash-es';
import {
  omsSaleOrderListDetail,
  omsSaleOrderSplit,
  type SaleOrderSplitDetailsDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { useOrderContext } from '../../../context/PageContext';
import { Modal, msgSuccess, msgWarn } from '@slt/base-ui';
import { retainNumberFourDecimal } from '@slt/base-utils';
import type { SplitOrderDTO, SplitOrderSkuDetailDTO } from './types';

export const useSplitOrder = () => {
  const [visible, setVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [originDataSource, setOriginDataSource] = useState<
    SplitOrderSkuDetailDTO[]
  >([]);
  const [dataSource, setDataSource] = useState<SplitOrderSkuDetailDTO[]>([]);
  const [splitOrderList, setSplitOrderList] = useState<SplitOrderDTO[]>([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  const { getCheckedRows, onReload } = useOrderContext();

  const { mutate: querySaleOrderSkuList, isMutating: isLoading } = useMutation(
    omsSaleOrderListDetail,
  );
  const { mutate: batchSplitOrder, isMutating: isSaveLoading } =
    useMutation(omsSaleOrderSplit);

  const getSaleOrderSkuList = useCallback(
    async (saleOrderId: string) => {
      if (saleOrderId) {
        const params = {
          saleOrderId,
        };
        const res = await querySaleOrderSkuList(params);
        if (res.success && res.data) {
          const newList = res.data?.map((item) => {
            const {
              id,
              goodsPic,
              goodsName,
              goodsCode,
              skuName,
              skuCode,
              goodsNum,
              weight = 0,
              supplierId,
              supplierName,
              saleInventoryNum,
            } = item;
            return {
              id,
              goodsPic,
              goodsName,
              goodsCode,
              skuName,
              skuCode,
              weight,
              supplierId,
              supplierName,
              saleInventoryNum,
              goodsNum,
              splitMaxNum: item.goodsNum,
              splitNum: item.goodsNum,
              singleWeight: retainNumberFourDecimal(
                Number(weight) / Number(goodsNum),
              ),
            };
          }) as SplitOrderSkuDetailDTO[];
          setOriginDataSource(newList);
          setDataSource(newList);
        }
      }
    },
    [querySaleOrderSkuList],
  );

  const showModal = useCallback(() => {
    const selected = getCheckedRows(true);
    if (selected?.selectedRows) {
      const { id } = selected?.selectedRows?.[0] || {};
      id && void getSaleOrderSkuList(id);
      setVisible(true);
    }
  }, [getCheckedRows, getSaleOrderSkuList]);

  const handleCancel = useCallback(() => {
    setOriginDataSource([]);
    setDataSource([]);
    setSplitOrderList([]);
    setSelectedRowKeys([]);
    setVisible(false);
    setConfirmVisible(false);
  }, []);

  /**全部还原 */
  const handleRestoreSplit = useCallback(() => {
    setSelectedRowKeys([]);
    setSplitOrderList([]);
    setDataSource(cloneDeep(originDataSource));
  }, [originDataSource]);

  const handleOk = useCallback(() => {
    if (splitOrderList?.length) {
      setConfirmVisible(true);
    } else {
      msgWarn('请先拆分新订单');
    }
  }, [splitOrderList?.length]);

  const handleConfirmCancel = useCallback(() => {
    setConfirmVisible(false);
  }, []);

  const onRowDataChange = useCallback(
    (row?: SplitOrderSkuDetailDTO, list?: SplitOrderSkuDetailDTO[]) => {
      if (!isEmpty(row) && list?.length) {
        const { splitNum, splitMaxNum } = row;
        let newRow = {
          ...row,
        };
        if (Number(splitNum) > Number(splitMaxNum)) {
          msgWarn('拆分数量不得大于可拆分数量');
          newRow = {
            ...newRow,
            splitNum: splitMaxNum,
          };
        }

        const newList = list.map((item) =>
          item.id === row.id ? newRow : item,
        );
        setDataSource(newList);
      }
    },
    [],
  );

  const onRowSelectionChange = useCallback((selectedRowKeys: React.Key[]) => {
    setSelectedRowKeys(selectedRowKeys);
  }, []);

  /**自定义拆分 */
  const handleSplitByCustom = useCallback(() => {
    if (selectedRowKeys?.length) {
      const newSelectedRows = dataSource?.filter((item) =>
        selectedRowKeys.includes(item.id),
      );

      let numTotal = 0;
      let weightTotal = 0;

      newSelectedRows?.forEach((item) => {
        const { singleWeight, splitNum } = item;
        numTotal += Number(splitNum);
        weightTotal += retainNumberFourDecimal(
          weightTotal + Number(singleWeight) * Number(splitNum),
        );
      });

      const result = {
        numTotal,
        weightTotal,
        goodsList: newSelectedRows,
      };

      const newDataSource = dataSource?.map((item) => {
        let newItem = { ...item };
        const result = newSelectedRows?.find((item2) => item2.id === item.id);
        if (result) {
          const splitMaxNum =
            Number(newItem.splitMaxNum) - Number(result.splitNum);
          newItem = {
            ...newItem,
            splitMaxNum,
            splitNum: splitMaxNum,
          };
        }
        return newItem;
      });
      setDataSource(newDataSource);
      setSplitOrderList([...splitOrderList, result]);
      setSelectedRowKeys([]);
    } else {
      msgWarn('请先勾选商品');
    }
  }, [dataSource, selectedRowKeys, splitOrderList]);

  /**按一单一品拆分 */
  const handleSplitBySingle = useCallback(() => {
    if (originDataSource?.length) {
      const newSplitOrderList: SplitOrderDTO[] = [];
      originDataSource.forEach((item) => {
        const { goodsNum = 0, singleWeight } = item;
        const list = Array.from({ length: goodsNum }, () => {
          return {
            numTotal: 1,
            weightTotal: singleWeight,
            goodsList: [{ ...item, splitNum: 1 }],
          };
        }) as SplitOrderDTO[];
        newSplitOrderList.push(...list);
      });

      //将可拆分数量置0
      const newDataSource = originDataSource.map((item) => {
        return { ...item, splitMaxNum: 0, splitNum: 0 };
      });
      setDataSource(newDataSource);
      setSplitOrderList(newSplitOrderList);
    }
  }, [originDataSource]);

  /**按供应商拆分 */
  const handleSplitBySupplier = useCallback(() => {
    if (originDataSource.length) {
      const obj: {
        [key: string]: SplitOrderSkuDetailDTO[];
      } = {};

      const newDataSource = originDataSource.map((item) => {
        const { supplierId } = item;
        if (supplierId) {
          /**按供应商id对商品汇总分类,并且将可拆分数量置0 */
          const list = obj[supplierId] || [];
          list.push(item);
          obj[supplierId] = list;

          return {
            ...item,
            splitMaxNum: 0,
            splitNum: 0,
          };
        }
        return item;
      });

      const newSplitOrderList = Object.keys(obj).map((item) => {
        const goodsList = obj[item] || [];
        return {
          numTotal: goodsList?.reduce(
            (pre, next) => pre + (next?.goodsNum || 0),
            0,
          ),
          weightTotal: goodsList?.reduce(
            (pre, next) => pre + (Number(next?.weight) || 0),
            0,
          ),
          goodsList: goodsList,
        };
      });

      setDataSource(newDataSource);
      setSplitOrderList(newSplitOrderList);
    }
  }, [originDataSource]);

  /**拆分前校验 */
  const handleCheckBeforeSplit = useCallback(
    (type: 'single' | 'supplier') => {
      const splitFn =
        type === 'single' ? handleSplitBySingle : handleSplitBySupplier;

      if (splitOrderList.length) {
        Modal.confirm({
          title: '提示',
          content: '您已手工添加了拆分后订单，是否需要覆盖？',
          onOk: () => {
            handleRestoreSplit();
            splitFn();
          },
        });
      } else {
        handleRestoreSplit();
        splitFn();
      }
    },
    [
      handleRestoreSplit,
      handleSplitBySingle,
      handleSplitBySupplier,
      splitOrderList.length,
    ],
  );

  /**拆分后预览 */
  const previewSplitList = useMemo(() => {
    /**已拆分商品 */
    const splitList = splitOrderList?.map((item) => {
      return {
        goodsList: item.goodsList?.map((item) => {
          return {
            ...item,
            splitMaxNum: item.splitNum,
          };
        }),
      };
    });
    /**未拆分商品 */
    const restList = dataSource?.filter((item) => item?.splitNum ?? 0 > 0);
    return [...splitList, { goodsList: restList }] as SplitOrderDTO[];
  }, [dataSource, splitOrderList]);

  const handleConfirmOk = useCallback(async () => {
    if (previewSplitList?.length) {
      const saleOrderSplitDetails: SaleOrderSplitDetailsDTO[] = [];
      previewSplitList?.forEach((item, idx) => {
        const { goodsList } = item;
        goodsList?.forEach((item) => {
          saleOrderSplitDetails.push({
            saleOrderDetailId: item.id,
            actualSplitNumber: item.splitNum,
            group: idx + 1,
          });
        });
      });

      const selected = getCheckedRows(true);
      const { id } = selected?.selectedRows?.[0] || {};
      const params = {
        saleOrderId: id,
        saleOrderSplitDetails,
      };
      const res = await batchSplitOrder(params);
      if (res.success) {
        msgSuccess('操作成功');
        handleCancel();
        onReload();
      }
    }
  }, [
    batchSplitOrder,
    getCheckedRows,
    handleCancel,
    onReload,
    previewSplitList,
  ]);

  /**如果商品明细中供应商都为空，不显示"按供应商拆分"按钮 */
  const showSplitBySupplierBtn = useMemo(() => {
    return dataSource?.some((item) => item.supplierId);
  }, [dataSource]);

  return {
    isLoading,
    isSaveLoading,
    visible,
    confirmVisible,
    dataSource,
    splitOrderList,
    selectedRowKeys,
    previewSplitList,
    showSplitBySupplierBtn,
    showModal,
    handleCancel,
    handleOk,
    handleSplitByCustom,
    handleCheckBeforeSplit,
    handleRestoreSplit,
    onRowSelectionChange,
    onRowDataChange,
    handleConfirmCancel,
    handleConfirmOk,
  };
};
