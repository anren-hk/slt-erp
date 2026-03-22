import { useCallback } from 'react';
import { msgWarn } from '@slt/base-ui';
import { isNil } from 'lodash-es';
import { maxBillDetailRows } from '@/constants/bill';

/**添加商品弹窗最大条数检验 */
export const checkAddGoodsMaxNumRule = {
  num: maxBillDetailRows,
  message: (num: number) => `添加后商品总行数将超过${num}条，无法继续添加`,
};

type Props = {
  /**已添加商品条数 */
  selectedNum?: number;
  /**总最大条数*/
  maxNum?: number;
};

/**校验商品条数是否超过最大限制 */
export const useCheckGoodsMaxNum = (props: Props) => {
  const { selectedNum = 0, maxNum } = props;

  /**点击添加商品、导入商品、选择原单按钮时判断单据是否已经超过最大限制校验 */
  const checkBeforeClick = useCallback(
    (callback?: () => void) => {
      if (!isNil(maxNum) && selectedNum >= maxNum) {
        msgWarn(`单据已达最大行数${maxNum}，无法添加新数据`);
        return false;
      } else {
        callback?.();
        return true;
      }
    },
    [maxNum, selectedNum],
  );

  /**勾选商品、原单后判断单据是否会超过最大限制校验 */
  const checkAfterSelected = useCallback(
    (currentSelectedNum = 0) => {
      if (!isNil(maxNum) && currentSelectedNum + selectedNum > maxNum) {
        msgWarn(`添加失败，添加后商品总数将超过最大限制${maxNum}`);
        return false;
      } else {
        return true;
      }
    },
    [maxNum, selectedNum],
  );

  /**单次最大勾选条数校验 */
  const checkSelectedMaxNum = useCallback(
    (currentSelectedNum: number) => {
      if (!isNil(maxNum) && currentSelectedNum > maxNum) {
        msgWarn(`添加后商品总行数将超过${maxNum}条，无法继续添加`);
        return false;
      } else {
        return true;
      }
    },
    [maxNum],
  );

  return {
    checkBeforeClick,
    checkAfterSelected,
    checkSelectedMaxNum,
  };
};
