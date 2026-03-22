import { useCallback, useEffect, useState, type RefObject } from 'react';
import type { CommonRecord, ValueType } from '@slt/base-utils';
import type { AddGoodsSkuModalProps } from '../sku/AddGoodsSkuModal.type';
import type { BizTableRef } from '@slt/biz-ui';
import type { BasicGoodsPageSkuDTO } from '@slt/services';

type Props = {
  tableRef: RefObject<BizTableRef<BasicGoodsPageSkuDTO>>;
} & Pick<AddGoodsSkuModalProps, 'tableRowKey' | 'echoData'> &
  Pick<
    NonNullable<AddGoodsSkuModalProps['goodsNumAttr']>,
    'goodsNumFieldName' | 'goodsNumIsRequired'
  >;

/**选择商品弹窗支持录入数量 */
export const useEditGoodsNum = (props: Props) => {
  const {
    tableRowKey = 'id',
    goodsNumFieldName = 'goodsNum',
    goodsNumIsRequired = true,
    tableRef,
    echoData,
  } = props;
  const [goodsNumInfo, setGoodsNumInfo] = useState<{ [key: string]: number }>(
    {},
  );

  /**初始化数量回显 */
  const handleEchoData = useCallback(async () => {
    const obj: { [key: string]: number } = {};
    const list = await echoData?.();
    if (list?.length) {
      list.forEach((item) => {
        const id = item[tableRowKey as keyof BasicGoodsPageSkuDTO] as string;
        if (id) {
          obj[id] = item[
            goodsNumFieldName as keyof BasicGoodsPageSkuDTO
          ] as number;
        }
      });
    }

    setGoodsNumInfo(obj);
  }, [echoData, goodsNumFieldName, tableRowKey]);

  useEffect(() => {
    void handleEchoData();
  }, [handleEchoData]);

  const getCurrentGoodsNum = useCallback(
    (record: CommonRecord) => {
      const id = record[tableRowKey] as string;
      return id ? goodsNumInfo[id] : null;
    },
    [goodsNumInfo, tableRowKey],
  );

  const onGoodsNumChange = useCallback(
    (value: ValueType | null, record: CommonRecord) => {
      const newValue = value as number;
      const id = record[tableRowKey] as string;
      if (id) {
        const newGoodsNumInfo = { ...goodsNumInfo, [id]: newValue };
        setGoodsNumInfo(newGoodsNumInfo);

        /**勾选状态处理：
         * 数量大于0时，自动勾选；
         * 数量小于等于0时，取消勾选。
         * (有场景支持勾选且数量支持为空) */
        const { selectedRowKeys = [], selectedRows = [] } =
          tableRef?.current?.getSelectedRows() || {};
        if (newValue > 0) {
          if (!selectedRowKeys?.includes(id)) {
            tableRef?.current?.setSelectedRows([
              ...selectedRows,
              record,
            ] as BasicGoodsPageSkuDTO[]);
          }
        } else if (
          (goodsNumIsRequired && newValue <= 0) ||
          (!goodsNumIsRequired && newValue === 0)
        ) {
          const newSelectedRows = selectedRows.filter(
            (item) => item[tableRowKey as keyof BasicGoodsPageSkuDTO] !== id,
          );
          tableRef?.current?.setSelectedRows(newSelectedRows);
        }
      }
    },
    [goodsNumInfo, goodsNumIsRequired, tableRef, tableRowKey],
  );

  const onRowSelectionChange = useCallback(() => {
    /**勾选后数量默认填充1,反之清空数量 */
    setTimeout(() => {
      const newGoodsNumInfo: { [key: string]: number } = {};
      const selectedRowsKeys =
        tableRef?.current?.getSelectedRows()?.selectedRowKeys || [];
      if (selectedRowsKeys?.length) {
        selectedRowsKeys.forEach((item) => {
          const id = item;
          if (goodsNumIsRequired && !goodsNumInfo[id]) {
            newGoodsNumInfo[id] = 1;
          } else {
            newGoodsNumInfo[id] = goodsNumInfo[id];
          }
        });
      }

      setGoodsNumInfo(newGoodsNumInfo);
    });
  }, [goodsNumInfo, goodsNumIsRequired, tableRef]);

  const updateSelectedGoodsNum = useCallback(
    (list: CommonRecord[]) => {
      return list?.map((record) => {
        const id = record[tableRowKey] as string;
        return {
          ...record,
          [goodsNumFieldName]: goodsNumInfo[id],
        };
      });
    },
    [goodsNumFieldName, goodsNumInfo, tableRowKey],
  );

  const clearGoodsNum = useCallback(() => {
    setGoodsNumInfo({});
  }, []);

  return {
    getCurrentGoodsNum,
    onGoodsNumChange,
    updateSelectedGoodsNum,
    onRowSelectionChange,
    clearGoodsNum,
  };
};
