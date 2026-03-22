import { useCallback } from 'react';
import { useMutation } from '@slt/net-query';
import {
  basicGoodsCombinationDetailByIds,
  type BasicGoodsPageSkuDTO,
} from '@slt/services';
import { GoodsCombineType } from '@slt/utils';

type Props = {
  onOk: ((list: BasicGoodsPageSkuDTO[]) => void) | null;
};

/**批量查询组合品下的子商品信息 */
export const useBatchQuerySubGoodsList = (props: Props) => {
  const { onOk } = props;

  const { mutate: querySubList, isMutating: isLoading } = useMutation(
    basicGoodsCombinationDetailByIds,
  );

  /**查询组合品下-子商品信息 */
  const batchQuerySubGoodsList = useCallback(
    async (list: BasicGoodsPageSkuDTO[]) => {
      if (list.length) {
        /**选择的组合品 */
        const combineGoodsList = list?.filter(
          (item) => item.type === GoodsCombineType['组合'],
        );
        /**选择的其他商品 */
        const otherGoodsList = list?.filter(
          (item) => item.type !== GoodsCombineType['组合'],
        );
        const params = {
          ids: combineGoodsList?.map((item) => item?.goodsId)?.join(),
        };
        const res = await querySubList(params);
        if (res.success && res.data) {
          const { data } = res;
          const newCombineGoodsList = combineGoodsList?.map((item) => {
            const { goodsCombinationDetailVOList = [] } =
              data?.find((item2) => item.goodsId === item2.goodsId) || {};
            const subGoodsList = goodsCombinationDetailVOList?.map((item) => {
              return {
                ...item,
                id: item.sourceSkuId,
                goodsId: item.sourceSpuId,
              };
            });
            return {
              ...item,
              subGoodsList,
            };
          });

          const newList = [...otherGoodsList, ...newCombineGoodsList];
          onOk?.(newList);
          return true;
        }
        return false;
      }
    },
    [onOk, querySubList],
  );

  return {
    isLoading,
    batchQuerySubGoodsList,
  };
};
