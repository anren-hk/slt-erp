import { Modal } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';

/**过滤重复商品 */
export const useFilterRepeatGoods = () => {
  const onFilterRepeatGoods = <T extends CommonRecord, K extends CommonRecord>(
    dataSource: T[],
    selected: K[],
  ) => {
    if (dataSource?.length && selected?.length) {
      const skuNoList: string[] = [];
      const newSelected: K[] = [];
      selected.forEach((item) => {
        const result = dataSource?.find((item2) => item2.skuId === item.skuId);
        if (result) {
          item.skuCode && skuNoList.push(item.skuCode);
        } else {
          newSelected.push(item);
        }
      });
      if (skuNoList?.length) {
        Modal.warning({
          title: '提示',
          content: (
            <>
              本次添加的规格编码：【{skuNoList?.join('、')}
              】在订单明细中已存在，系统已自动过滤。
            </>
          ),
        });
      }
      return newSelected;
    }

    return selected;
  };

  return {
    onFilterRepeatGoods,
  };
};
