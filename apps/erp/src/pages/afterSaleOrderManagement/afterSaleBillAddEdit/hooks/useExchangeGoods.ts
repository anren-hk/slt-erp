/***
 * 更换商品hook
 */
import { useCallback } from 'react';
import type {
  AfterSaleOrderCreateUpdateDetailRequest,
  BasicGoodsPageSkuDTO,
} from '@slt/services';
import { omsGetGoodsInCombineDetail } from '@slt/services';
import {
  AfterSalesBusinessType,
  maxInputInt,
  GoodsCombineType,
} from '@slt/utils';
import { useCacheGoodsMap } from './useCacheGoodsMap';
import { useMutation } from '@slt/net-query';
import type { CommonRecord } from '@slt/base-utils';
import {
  correctNumPrecision,
  retainNumberFourDecimal,
  retainNumberTwoDecimal,
} from '@slt/base-utils';
import { v4 as uuidv4 } from 'uuid';
import { formatApplyNumber } from '../../utils';

interface IProps {
  afterSaleType: AfterSalesBusinessType;
  dataSource: AfterSaleOrderCreateUpdateDetailRequest[];
  setNewStrategyDiscounts: (
    modifiedSkuIdList: Array<any>,
    allSkuIdList: AfterSaleOrderCreateUpdateDetailRequest[],
    action?: 'delete' | 'change',
  ) => Promise<AfterSaleOrderCreateUpdateDetailRequest[] | undefined>;
}

/***
 * 策略
 * 1、换货商品由于没有产生后端交互此时并没有唯一的明细id所以我们依然可以将id改造为之前的id-copy进行退换联动
 * 此时我们增加一个字段relatedItemId标明关联的原始id
 * 2、 增加缓存，对第一个进行更换的原始商品进行Map缓存映射，当切换售后类型时我们根据relatedItemId在缓存中进行恢复，恢复完成清空缓存；
 * 注意：换货模式并不需要因为换货模式的还原本质时依赖退货记录进行还原所以无需关注
 *
 */

export const useExchangeGoods = (props: IProps) => {
  const { dataSource, afterSaleType, setNewStrategyDiscounts } = props;
  const {
    hasOriginalGoods,
    saveOriginalGoods,
    getOriginalGoods,
    clearOriginalGoods,
  } = useCacheGoodsMap();
  //退货这里由于要根据组合品比例退货所以要查一下
  const { mutate: queryGoodsCombinationDetailIdNet, isMutating: isLoading } =
    useMutation(omsGetGoodsInCombineDetail);

  //格式化价格
  const formatPrice = (value?: number | string) => {
    if (isNaN(Number(value))) {
      return 0;
    }

    return Number(value);
  };

  /**
   * 组合品折算辅助函数
   * 用途：当“原商品是组合品（父）”，且选中的商品是该组合品中的“明细（子）”时，
   *      按“父”的单价与组合明细的分摊比例、明细数量来折算“子”的单价。
   */
  const recomputeByCombination = (params: {
    detailGoodsList?: CommonRecord[]; // 组合品明细列表（接口返回）
    originalItem: AfterSaleOrderCreateUpdateDetailRequest; // 父（原始）条目（用于取 salePrice/purchasePrice/applyNum）
    selectedGoods: BasicGoodsPageSkuDTO; // 选中的子商品
    matchBy?: 'sourceSkuId' | 'skuId'; // 组合明细匹配字段，默认按 sourceSkuId 匹配
  }) => {
    const { detailGoodsList, originalItem, selectedGoods } = params;
    if (!Array.isArray(detailGoodsList) || detailGoodsList.length === 0) {
      return null;
    }

    // 父的价格基数：优先使用订单里的单价字段
    const parentSalePrice = Number(
      originalItem?.salePrice ?? originalItem?.price ?? 0,
    );
    const parentPurchasePrice = Number(
      (originalItem as any)?.purchasePrice ?? 0,
    );
    // 选中子 sku 的匹配 key
    const selectedKey = selectedGoods.id;
    // 在组合明细中寻找匹配项（字段名按实际接口调整）
    const matched = detailGoodsList.find((d) => {
      const detailKey = d?.sourceSkuId as string;
      return detailKey && String(detailKey) === String(selectedKey);
    });
    if (!matched) {
      return null;
    }

    // 分摊比例与明细数量
    const shareRatioRaw = matched?.apportionmentRatio
      ? Number(matched?.apportionmentRatio) / 100
      : 1;
    //组合品数量比例
    const detailQty = Number(matched?.goodsNum) || 1;
    //下单数量
    const goodsNum = Number(originalItem?.goodsNum ?? 0) * detailQty;
    //已售后数量
    const appliedNumRaw = Number(matched?.hasApplyNum ?? 0) || 0;
    //可售后数量
    const canReturnNum = formatApplyNumber(Number(matched?.canApplyNum) || 0);
    //分摊比例
    const shareRatio = Number(shareRatioRaw ?? 0); // 0.3 表示 30%
    if (!detailQty || detailQty <= 0) {
      return null;
    }

    // 销售单价
    const childSalePrice = correctNumPrecision(
      (parentSalePrice * shareRatio) / detailQty,
    );

    //销售金额
    const saleAmount = correctNumPrecision(
      Number(childSalePrice ?? 0) * canReturnNum,
    );
    //退款金额
    const refundAmount = correctNumPrecision(
      Number(childSalePrice ?? 0) * canReturnNum,
    );
    //采购单价
    const childPurchasePrice = correctNumPrecision(
      (parentPurchasePrice * shareRatio) / detailQty,
    );
    //定价
    const pricingPrice = retainNumberFourDecimal(
      Number(matched?.pricingPrice) || 0,
    );
    return {
      //下单数量
      goodsNum: goodsNum ?? 0,
      //可退数量
      canReturnNum: canReturnNum ?? 0,
      //已售后数量
      hasAfterApplyNum: appliedNumRaw ?? 0,
      //售后数量
      applyNum: canReturnNum ?? 1,
      //售后单价
      price: retainNumberFourDecimal(childSalePrice ?? 0),
      //销售单价
      salePrice: retainNumberFourDecimal(childSalePrice ?? 0),
      //销售金额=退货数量*销售单价
      totalAmount: retainNumberTwoDecimal(saleAmount ?? 0),
      //采购金额 = 退货数量*采购单价
      purchaseAmount: retainNumberTwoDecimal(childPurchasePrice * canReturnNum),
      //退货金额=退货数量*售后单价
      amount: retainNumberTwoDecimal(refundAmount),
      //定价
      pricingPrice: pricingPrice,
    };
  };

  const onExchangeGoods = useCallback(
    async (list?: BasicGoodsPageSkuDTO[], id?: string) => {
      if (!list?.length || !id) {
        return;
      }

      const selectedGoodsList = list;
      // 根据id找到dataSource中的目标数据，如果找不到则直接去缓存中找
      const targetIndex = dataSource.findIndex((item) => item.id === id);
      const cacheTargetData = getOriginalGoods(id);
      if (targetIndex === -1 && !cacheTargetData) {
        return;
      }

      const target = dataSource[targetIndex];
      let newDataSource = [...dataSource];
      // 组合明细缓存（仅在原始条目是组合品时去查询并赋值）
      const combinationDetailList: any[] | undefined = [];
      if (
        afterSaleType === AfterSalesBusinessType.退货 ||
        afterSaleType === AfterSalesBusinessType.拒收退货
      ) {
        newDataSource.splice(targetIndex, 1);
        let originalItem: AfterSaleOrderCreateUpdateDetailRequest | undefined;
        if (!target.relatedItemId) {
          //如果还没有关联id说明第一次换商品，此时直接吧最开始的这条进行缓存
          saveOriginalGoods(target.id, target);
          originalItem = target;
        }
        if (target?.relatedItemId) {
          originalItem = getOriginalGoods(target.relatedItemId);
        }

        //这里判断有问题 如果原商品是组合并且选中的新商品明细不是组合才走这里不然都走常规逻辑
        if (originalItem?.combine) {
          const { data: detailGoodsList } =
            await queryGoodsCombinationDetailIdNet({
              saleOrderId: originalItem?.billId || '',
              saleOrderDetailRequestList: selectedGoodsList?.map((el) => {
                return {
                  goodsId: el.goodsId,
                  skuId: el?.id,
                  refundType: AfterSalesBusinessType.退货,
                  applyNum: originalItem?.applyNum,
                  saleOrderDetailId: null,
                  changeOriginalSaleOrderDetailId: originalItem?.id,
                };
              }),
            });
          if (detailGoodsList?.length) {
            selectedGoodsList.map((el, index) => {
              const {
                combineDetailOne,
                combinationDetail,
                hasApplyNum,
                canApplyNum,
              } = detailGoodsList?.[index] ?? {};
              if (combineDetailOne) {
                combinationDetailList?.push({
                  ...el,
                  ...combinationDetail,
                  hasApplyNum,
                  canApplyNum,
                });
              }
            });
          }
        }

        const newItems = selectedGoodsList.map((selectedGoods, index) => {
          // 1) 常规字段安全读取
          const isCombine = selectedGoods?.type === GoodsCombineType['组合'];
          const goodsPic = isCombine
            ? (selectedGoods?.firstMainPicUrl ?? '')
            : (selectedGoods?.specPicUrlList?.[0]?.url ?? '');
          const skuCode = selectedGoods?.goodsSkuNo ?? '';
          const skuName = selectedGoods?.goodsSkuName ?? '';
          const pricingPrice = Number(selectedGoods?.price ?? 0);

          // 2) 若有组合明细，按组合逻辑折算子单价与申请数量
          let recomputed;

          //只有selectedGoods在组合中的情况下才去计算
          const combinationDetailListIds = combinationDetailList.map(
            (el) => el.id,
          );
          if (
            combinationDetailList?.length &&
            combinationDetailListIds.includes(selectedGoods.id)
          ) {
            recomputed = recomputeByCombination({
              detailGoodsList: combinationDetailList,
              originalItem:
                (originalItem as AfterSaleOrderCreateUpdateDetailRequest) ||
                target,
              selectedGoods,
            });
          }

          const newItem: AfterSaleOrderCreateUpdateDetailRequest = {
            // 使用新商品的基本信息
            id: `${selectedGoods.id}-${Date.now()}-${index}`,
            goodsId: selectedGoods.goodsId,
            goodsName: selectedGoods.goodsName,
            goodsCode: selectedGoods.goodsNo,
            goodsPic,
            skuId: selectedGoods.id,
            skuCode,
            skuName,
            pricingPrice,
            // 退货生成的新条目：金额初始化
            goodsNum: 0,
            price: formatPrice(selectedGoods?.standardPrice ?? 0),
            amount: retainNumberTwoDecimal(
              formatPrice(selectedGoods?.standardPrice ?? 0),
            ),
            totalAmount: retainNumberTwoDecimal(
              formatPrice(selectedGoods?.standardPrice ?? 0),
            ),
            salePrice: formatPrice(selectedGoods?.standardPrice ?? 0),
            refundAmount: retainNumberTwoDecimal(
              Number(selectedGoods?.standardPrice ?? 0),
            ),
            canReturnNum: maxInputInt,
            // 保持原有目标数据的其他字段
            applyNum: 1,
            purchasePrice: selectedGoods?.purchasePrice ?? 0,
            purchaseAmount: selectedGoods?.purchasePrice ?? 0,
            afterSaleType: AfterSalesBusinessType.退货,
            billId: undefined,
            // 其他必要字段
            combine: isCombine || false,
            giftFlag: false,
            hasAfterApplyNum: 0,
            supplierId: (target.supplierId as string) || '',
            relatedItemId: target?.relatedItemId || target?.id,
            uid: uuidv4(),
            isNeedGetPriceStrategy: recomputed ? false : true,
            ...recomputed,
          };
          return newItem;
        });
        //这里需要查一下价格策略
        newDataSource.splice(targetIndex, 0, ...newItems);
        const priceData = await setNewStrategyDiscounts(
          newItems,
          newDataSource?.filter(
            (item) => item.uid && item.isNeedGetPriceStrategy,
          ),
          'change',
        );
        if (priceData?.length) {
          const resUUids = priceData?.map((el) => el?.uid);
          newDataSource = newDataSource?.map((el) => {
            if (el.uid && resUUids.includes(el?.uid)) {
              return {
                ...el,
                ...priceData.find((item) => item?.uid === el?.uid),
              };
            } else {
              return el;
            }
          });
        }
      }

      if (afterSaleType === AfterSalesBusinessType.换货) {
        // 换货场景：支持不同商品的换货
        const selectedGoods = selectedGoodsList[0];

        // 判断是否为换货商品（带-copy后缀）
        if (target.id.includes('-copy')) {
          // 更新换货商品信息
          const originalId = target.id.replace('-copy', '');
          const originalIndex = newDataSource.findIndex(
            (item) => item.id === originalId,
          );
          if (originalIndex !== -1) {
            // 更新换货商品信息
            const updatedExchangeItem: AfterSaleOrderCreateUpdateDetailRequest =
              {
                ...target,
                id: `${originalId}-copy`,
                // 更新换货商品信息
                goodsId: selectedGoods.goodsId,
                goodsName: selectedGoods.goodsName,
                goodsCode: selectedGoods.goodsNo,
                goodsPic:
                  selectedGoods?.type === GoodsCombineType['组合']
                    ? selectedGoods?.firstMainPicUrl
                    : selectedGoods.specPicUrlList?.[0]?.url,
                skuId: selectedGoods.id,
                skuCode: selectedGoods.goodsSkuNo as string,
                skuName: selectedGoods.goodsSkuName as string,
                afterSaleType: AfterSalesBusinessType.换货,
                billId: undefined,
                relatedItemId: target.relatedItemId || target.id,
                exchangeGoodsId: selectedGoods.id,
                combine:
                  selectedGoods.type === GoodsCombineType['组合'] || false,
              };
            newDataSource[targetIndex] = updatedExchangeItem;

            // 同时更新原始退货商品的换货组ID
            newDataSource[originalIndex] = {
              ...newDataSource[originalIndex],
              isExchangeMain: true,
            };
          }
        }
      }

      if (afterSaleType === AfterSalesBusinessType.补发) {
        newDataSource.splice(targetIndex, 1);
        if (!target.relatedItemId && !hasOriginalGoods(target.id)) {
          //如果还没有关联id说明第一次换商品，此时直接吧最开始的这条进行缓存
          saveOriginalGoods(target.id, target);
        }

        const newItems = selectedGoodsList.map((selectedGoods, index) => {
          const newItem: AfterSaleOrderCreateUpdateDetailRequest = {
            // 使用新商品的基本信息
            id: `${selectedGoods.id}-${Date.now()}-${index}`,
            goodsId: selectedGoods.goodsId,
            goodsName: selectedGoods.goodsName,
            goodsCode: selectedGoods.goodsNo,
            goodsPic:
              selectedGoods?.type === GoodsCombineType['组合']
                ? selectedGoods?.firstMainPicUrl
                : selectedGoods.specPicUrlList?.[0]?.url,
            skuId: selectedGoods.id,
            skuCode: selectedGoods.goodsSkuNo,
            skuName: selectedGoods.goodsSkuName,
            pricingPrice: (selectedGoods.price as number) || 0,
            // 补发商品的特定字段设置
            goodsNum: 0, // 下单数量=0
            price: 0, // 售后单价=0
            amount: 0, // 补发金额=0
            totalAmount: 0, // 销售金额=0
            salePrice: 0,
            refundAmount: 0,
            canReturnNum: maxInputInt,
            // 保持原有目标数据的其他字段
            applyNum: target.applyNum,
            purchaseAmount: target.purchaseAmount,
            afterSaleType: AfterSalesBusinessType.补发,
            // billId 赋值为 undefined标识未关联单据
            billId: undefined,
            // 其他必要字段
            combine: selectedGoods.type === GoodsCombineType['组合'] || false,
            giftFlag: false,
            hasAfterApplyNum: 0,
            supplierId: (target.supplierId as string) || '',
            relatedItemId: target?.relatedItemId || target?.id,
          };
          return newItem;
        });

        // 在原位置插入新商品
        newDataSource.splice(targetIndex, 0, ...newItems);
      }

      // 更新数据源
      return newDataSource;
    },
    [
      afterSaleType,
      dataSource,
      getOriginalGoods,
      hasOriginalGoods,
      saveOriginalGoods,
      queryGoodsCombinationDetailIdNet,
      setNewStrategyDiscounts,
    ],
  );

  //还原dataSource为最初的dataSource,主要针对补发场景换到其他的诸如换货、退货、退款的地方，需要根据数据中的relatedItemId去缓存中取出商品信息，然后去重加入到商品列表中作为返回,

  const onRestoreDataSource = useCallback(
    (dataSource: AfterSaleOrderCreateUpdateDetailRequest[]) => {
      // 创建一个Map来存储需要还原的商品，用于去重
      const restoreMap = new Map<
        string,
        AfterSaleOrderCreateUpdateDetailRequest
      >();

      // 过滤出补发商品并处理
      const nonResendItems: AfterSaleOrderCreateUpdateDetailRequest[] = [];
      dataSource.forEach((item) => {
        // 如果是补发商品且有relatedItemId
        if (
          (item.afterSaleType === AfterSalesBusinessType.补发 ||
            item.afterSaleType === AfterSalesBusinessType.退货) &&
          item.relatedItemId
        ) {
          // 从缓存中获取原始商品信息
          const originalGoods = getOriginalGoods(item.relatedItemId);
          if (originalGoods && !restoreMap.has(item.relatedItemId)) {
            // 将原始商品加入Map中，以relatedItemId为key去重
            restoreMap.set(item.relatedItemId, originalGoods);
          }
        } else {
          // 非补发商品直接保留
          nonResendItems.push(item);
        }
      });

      // 将去重后的原始商品转换为数组
      const restoreItems = Array.from(restoreMap.values());
      // 合并非补发商品和还原的商品
      const originGoodsList = [...nonResendItems, ...restoreItems];
      const filterDealData = originGoodsList?.filter((item) => {
        const id = item?.id;
        return typeof id === 'string' && !id.includes('-copy');
      });
      // 最终去重处理
      return filterDealData.length
        ? [...new Map(filterDealData.map((r) => [r.id, r])).values()]
        : [];
    },
    [getOriginalGoods],
  );

  return {
    onExchangeGoods,
    onRestoreDataSource,
    clearOriginalGoods,
    isLoading,
  };
};
