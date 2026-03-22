import type { PurchaseBillDetailDTO } from '@/pages/inWarehouseManagement/types';
import { isNil, uniqBy } from 'lodash-es';
import { useCallback, useLayoutEffect, useState } from 'react';
import type { AddGoodsSkuFromInWarehouseOrderProps } from './AddGoodsSkuFromInWarehouseOrder';
import { Form, msgWarn } from '@slt/base-ui';
import { useCheckGoodsMaxNum } from '@/hooks/bizHooks';
import type { FormValue } from './types';

export const useAddGoodsSkuFromInWarehouse = (
  props: AddGoodsSkuFromInWarehouseOrderProps,
) => {
  const { selectedNum, maxNum, onOk, beforeTrigger, defaultSelectRows } = props;
  const [billDataSource, setBillDataSource] = useState<any[]>([]);
  const [form] = Form.useForm<FormValue>();

  // 单据列表已勾选数据
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  // 当前选中的billId，用于查询展示下面商品表格数据
  const [currentBillId, setCurrentBillId] = useState<string | undefined>(
    undefined,
  );

  // 缓存查询到的单据的商品数据，以及记录商品数据勾选状态
  const [billGoodsDetailList, setBillGoodsDetailList] = useState<
    | Record<string, (PurchaseBillDetailDTO & { selected?: boolean })[]>
    | undefined
  >(undefined);

  const supplierId = Form.useWatch('supplierId')?.value;

  const { checkSelectedMaxNum } = useCheckGoodsMaxNum({
    selectedNum,
    maxNum,
  });

  const handleBeforeTrigger = async () => {
    const result = beforeTrigger ? await beforeTrigger() : true;
    if (defaultSelectRows) {
      onSelect(defaultSelectRows?.[0], true);
    }
    if (result && supplierId) {
      form.setFieldsValue({
        supplierId,
      });
    } else {
      form.setFieldsValue({
        supplierId: undefined,
      });
    }
    return result;
  };

  const beforeListData = (data: any[]) => {
    setBillDataSource(data);
    if (data.length > 0) {
      // 初始化拿到数据，设置默认选中第一条数据
      setCurrentBillId(data[0].id);
    } else {
      setCurrentBillId(undefined);
    }
    return data;
  };

  const handleRowClick = (billId: string) => {
    setCurrentBillId(billId);
  };

  // 统一处理单据勾选取消勾选数据
  const updateSelectedRows = useCallback(
    (oldRows: any[], newRows: any[], selected: boolean) => {
      let selectedRows: any[] = [];
      if (selected) {
        selectedRows = uniqBy([...newRows, ...oldRows], 'id');
      } else {
        selectedRows = oldRows.filter(
          (row) => !newRows.some((newRow) => newRow.id === row.id),
        );
      }

      return selectedRows;
    },
    [],
  );

  /** 统一处理 商品勾选取消勾选数据 */
  const updateSelectedRow = useCallback(
    (oldList: any[], goodsDetailKeys: any[], selected: boolean) => {
      const newList =
        oldList?.map((goods) => {
          // 组合品支持选择明细品退货，子商品可以独立选择
          if (goodsDetailKeys.includes(goods.id)) {
            // 当前商品id勾选状态变化
            return {
              ...goods,
              selected,
            };
          }
          // 如果是父商品被勾选/取消，需要同步所有子商品
          if (
            goods.parentDetailId &&
            goodsDetailKeys.includes(goods.parentDetailId)
          ) {
            return {
              ...goods,
              selected,
            };
          }
          return goods;
        }) ?? [];

      // 再处理一次组合商品的勾选状态
      // 如果组合商品的所有子商品都勾选了，组合商品本身也勾选
      // 如果组合商品的部分子商品勾选了，组合商品本身不勾选（支持部分子商品退货）
      const finalList = newList.map((goods, i, arr) => {
        if (!goods.detailList) {
          return goods;
        } else {
          const childItems = arr.filter(
            (item) => item.parentDetailId === goods.id,
          );
          // 如果所有子商品都勾选了，父商品也勾选
          const allSelected =
            childItems.length > 0 && childItems.every((e) => e.selected);
          // 如果部分子商品勾选了，父商品不勾选（支持明细品单独退货）
          return {
            ...goods,
            selected: allSelected,
          };
        }
      });

      const isRowSelected = finalList.some((goods) => goods.selected);

      return {
        newList: finalList,
        isRowSelected,
      };
    },
    [],
  );

  const onSelect = useCallback(
    (record: any, selected: boolean) => {
      const { id } = record;
      setCurrentBillId(id);
      if (id in (billGoodsDetailList ?? {})) {
        setBillGoodsDetailList((prev) => ({
          ...prev,
          [id]:
            prev![id]?.map((item) => ({
              ...item,
              selected,
            })) ?? [],
        }));
      } else {
        setBillGoodsDetailList((prev) => ({ ...prev, [id]: [] }));
      }

      setSelectedRows((prev) => updateSelectedRows(prev, [record], selected));
    },
    [billGoodsDetailList, updateSelectedRows],
  );

  const handleGoodsSelectAll = useCallback(
    (selected: boolean) => {
      if (!billGoodsDetailList || !currentBillId) {
        return;
      }

      const { newList, isRowSelected } = updateSelectedRow(
        billGoodsDetailList[currentBillId],
        billGoodsDetailList[currentBillId].map((i) => i.id),
        selected,
      );

      const currentRow = billDataSource.find(
        (item) => item.id === currentBillId,
      );

      setSelectedRows((prev) =>
        updateSelectedRows(prev, [currentRow], isRowSelected),
      );
      setBillGoodsDetailList((prev) => ({
        ...prev,
        [currentBillId]: newList,
      }));
    },
    [
      billGoodsDetailList,
      currentBillId,
      updateSelectedRow,
      updateSelectedRows,
      billDataSource,
    ],
  );

  const handleGoodsSelect = useCallback(
    (record: any, selected: boolean) => {
      if (!billGoodsDetailList || !currentBillId) {
        return;
      }

      // 先根据当前currentRowId判断是否勾选，当前商品勾选状态影响currentRowId的单据的勾选状态
      // currentRow未勾选，selected true则需要勾选上currentRow，放入selectedRows
      const currentRow = billDataSource.find((row) => row.id === currentBillId);
      const { newList, isRowSelected } = updateSelectedRow(
        billGoodsDetailList[currentBillId],
        [record.id],
        selected,
      );

      setSelectedRows((prev) =>
        updateSelectedRows(prev, [currentRow], isRowSelected),
      );
      setBillGoodsDetailList((prev) => ({
        ...prev,
        [currentBillId]: newList,
      }));
    },
    [
      billGoodsDetailList,
      currentBillId,
      billDataSource,
      updateSelectedRow,
      updateSelectedRows,
    ],
  );

  const handleCancel = () => {
    setSelectedRows([]);
    setCurrentBillId(undefined);
    setBillGoodsDetailList(undefined);
  };

  const handleOk = useCallback(
    (cb: any) => {
      if (selectedRows.length === 0) {
        msgWarn('请先选择数据');
        return;
      }

      /**校验单次最大勾选条数 */
      if (
        !isNil(selectedNum) &&
        !isNil(maxNum) &&
        !checkSelectedMaxNum(selectedRows?.length)
      ) {
        return;
      }

      // 先校验是否是同一供应商
      const isNotSameSupplier = selectedRows.some(
        (row) => row.supplierId !== selectedRows[0].supplierId,
      );
      if (isNotSameSupplier) {
        msgWarn('仅支持选择同一供应商的采购入库单');
        return;
      }

      // 遍历勾选的单据，将勾选单据中勾选的商品给返回
      const goodsList = selectedRows.reduce((acc, cur) => {
        const list = (billGoodsDetailList?.[cur.id] || [])
          .filter((item) => {
            // 过滤掉最大组合商品数量为0的主商品
            return (
              item.selected &&
              (isNil(item.maxReturnableNum) || item.maxReturnableNum > 0)
            );
          })
          .map((ele) => ({
            ...ele,
            gift: ele.isGift,
            billNo: cur.billNo,
            supplierId: cur.supplierId,
            supplierName: cur.supplierName,
            warehouseId: cur.warehouseId,
            warehouseName: cur.warehouseName,
          }));
        return [...acc, ...list];
      }, []);

      // 外部判断并关闭弹窗
      onOk?.(
        goodsList,
        () => {
          cb();
          handleCancel();
        },
        selectedRows,
      );
    },
    [
      billGoodsDetailList,
      checkSelectedMaxNum,
      maxNum,
      onOk,
      selectedNum,
      selectedRows,
    ],
  );

  return {
    supplierId,
    form,
    selectedRows,
    currentBillId,
    billGoodsDetailList,
    setBillGoodsDetailList,
    setBillDataSource,
    setCurrentBillId,
    setSelectedRows,
    beforeListData,
    handleRowClick,
    onSelect,
    handleGoodsSelect,
    handleGoodsSelectAll,
    handleOk,
    handleCancel,
    handleBeforeTrigger,
  };
};
