/***
 * 组合品新增/编辑相关逻辑处理
 */
import { useEffect, useCallback, useState, useRef } from 'react';
import type {
  PriceTypeEnum,
  CombinationGoodsFormData,
  CombinationDetailItem,
} from '../types';
import {
  mapBackendToFrontend,
  mapFrontendToBackend,
} from '../utils/priceTypeMapping';
import { useMutation } from '@slt/net-query';
import {
  basicGoodsChangeConfigSyncQueryConfigByType,
  basicGoodsChangeConfigSyncSaveUpdate,
  basicGoodsSkuPrice,
} from '@slt/services';
import { GoodsInfoSyncConfigType } from '@slt/utils';
import { PriceType } from '../components/keyInfo/PriceInput';
import { type FormInstance } from '@slt/base-ui';
import {
  retainNumberTwoDecimal,
  retainNumberFourDecimal,
  retainNumberSixDecimal,
} from '@slt/base-utils';
import { isNil } from 'lodash-es';

interface IProps {
  mode?: 'add' | 'edit' | 'view';
  isDistributionType?: boolean;
  form: FormInstance<CombinationGoodsFormData>;
}

// 定义类型
interface FormValues {
  referenceCost?: { priceType: number; value?: number };
  price?: { priceType: number; value?: number };
  priceType?: PriceTypeEnum;
  selfComField09Source?: { type: number; value?: number };
  selfComField10Source?: { type: number; value?: number };
  selfComField11Source?: { type: number; value?: number };
  weight: { type: number; value?: number };
  standardPrice: { type: number; value?: number };
  [key: string]: any;
}

interface ConfigValues {
  referenceCostSource?: number;
  pricingPriceSource?: number;
  unitPriceSource?: number;
  selfComField09Source?: number;
  selfComField10Source?: number;
  selfComField11Source?: number;
  id?: string;
  [key: string]: any;
}

export const useAddInitLogics = (props: IProps) => {
  const { mode, isDistributionType, form } = props;
  const timerRef = useRef<number | null>(null);
  const { mutate: getGoodsSysConfigInfo } = useMutation(
    basicGoodsChangeConfigSyncQueryConfigByType,
  );
  const { mutate: mutateBasicGoodsSkuPrice } = useMutation(basicGoodsSkuPrice);
  const [sysGoodsConfigInfo, setSysGoodsConfigInfo] = useState<ConfigValues>();
  const { mutate: goodsChangeConfigSyncSaveUpdate } = useMutation(
    basicGoodsChangeConfigSyncSaveUpdate,
  );
  const initAddModeData = useCallback(async () => {
    if (mode !== 'add') {
      return;
    }

    const goodsSysConfigInfo = await getGoodsSysConfigInfo(
      GoodsInfoSyncConfigType.商品,
    );
    if (goodsSysConfigInfo && goodsSysConfigInfo.data) {
      setSysGoodsConfigInfo(goodsSysConfigInfo.data);
      const {
        selfUnitPriceType,
        disUnitPriceType,
        referenceCostSource,
        pricingPriceSource,
        selfComField09Source,
        selfComField10Source,
        selfComField11Source,
        weightSource,
        standardPriceSource,
      } = goodsSysConfigInfo.data;
      // 检查是否存在 unitPriceSource 字段
      if (selfUnitPriceType !== undefined || disUnitPriceType !== undefined) {
        const unitPriceType = isDistributionType
          ? disUnitPriceType
          : selfUnitPriceType;
        // 使用映射工具将后端的 unitPriceSource 映射到前端的 PriceTypeEnum
        const frontendPriceType = mapBackendToFrontend(
          unitPriceType,
          Boolean(isDistributionType),
        );
        // 如果找到了对应的映射，则更新表单值
        if (frontendPriceType) {
          form?.setFieldsValue({ priceType: frontendPriceType });
        }
      }

      //检查重量和标准价取值来源是否有配置过
      if (weightSource || standardPriceSource) {
        // 更新表单中的价格信息
        form.setFieldValue('priceInfo', [
          {
            weight: {
              type: weightSource || PriceType.AUTO,
              value: undefined,
            },
            standardPrice: {
              type: standardPriceSource || PriceType.AUTO,
              value: undefined,
            },
          },
        ]);
      }
      //检查定价取值来源是否有配置过
      if (referenceCostSource || pricingPriceSource) {
        form?.setFieldsValue({
          referenceCost: {
            priceType: isDistributionType
              ? PriceType.MANUAL
              : referenceCostSource || PriceType.AUTO,
            value: undefined,
          },
          price: {
            priceType: pricingPriceSource || PriceType.AUTO,
            value: undefined,
          },
        });
        //检查数值取值来源是否有配置过
        if (
          (selfComField09Source ||
            selfComField10Source ||
            selfComField11Source) &&
          !isDistributionType
        ) {
          const customerFieldDefaultValue = {
            customFieldValueRequestMap: {
              field09: {
                type: selfComField09Source,
                value: undefined,
              },
              field10: {
                type: selfComField10Source,
                value: undefined,
              },
              field11: {
                type: selfComField11Source,
                value: undefined,
              },
            },
          };
          form.setFieldsValue(customerFieldDefaultValue);
        }
      }
    }
  }, [isDistributionType, mode, getGoodsSysConfigInfo, form]);

  useEffect(() => {
    void initAddModeData();
    return () => {
      timerRef.current && clearTimeout(timerRef.current);
    };
  }, [initAddModeData]);

  const handleFormValuesChange = useCallback(
    async (change: Partial<FormValues>) => {
      const values: ConfigValues = {};
      let newGoodsCombinationList: CombinationDetailItem[] = [];
      if ('field09' in change) {
        values.selfComField09Source = change.field09?.type;
      }
      if ('field10' in change) {
        values.selfComField10Source = change.field10?.type;
      }
      if ('field11' in change) {
        values.selfComField11Source = change.field11?.type;
      }
      if ('referenceCost' in change) {
        values.referenceCostSource = change.referenceCost?.priceType;
        if (change.referenceCost?.priceType === PriceType.AUTO) {
          //明细数据
          const { goodsCombinationList } = form?.getFieldsValue() ?? [];
          const goodsCombinationListDeal = isDistributionType
            ? goodsCombinationList?.filter((el) => !el.gift)
            : goodsCombinationList;
          const isDetailReferenceCostEmpty = goodsCombinationListDeal?.every(
            (el) => isNil(el.referenceCost),
          );
          //计算价格unitPrice之和
          const totalReferenceCost = isDetailReferenceCostEmpty
            ? undefined
            : goodsCombinationListDeal?.reduce((pre, cur) => {
                pre += Number(cur.referenceCost) * Number(cur.goodsNum) || 0;
                return pre;
              }, 0);
          form?.setFieldsValue({
            referenceCost: {
              value: totalReferenceCost
                ? retainNumberFourDecimal(totalReferenceCost ?? 0)
                : undefined,
              priceType: change.referenceCost?.priceType,
            },
          });
        }
      }
      //如果修改标准售价
      if ('standardPrice' in change) {
        values.standardPriceSource = change.standardPrice?.type;
        if (change.standardPrice?.type === PriceType.AUTO) {
          const { goodsCombinationList, priceInfo } =
            form?.getFieldsValue() ?? [];
          const isDetailStandardPriceEmpty = goodsCombinationList?.every((el) =>
            isNil(el.standardPrice),
          );
          //计算价格unitPrice之和
          const totalStandardPrice = isDetailStandardPriceEmpty
            ? undefined
            : goodsCombinationList
                ?.filter((el) => !el.gift)
                .reduce((pre, cur) => {
                  pre += Number(cur.standardPrice) * Number(cur.goodsNum) || 0;
                  return pre;
                }, 0);
          form.setFieldValue('priceInfo', [
            {
              ...priceInfo?.[0],
              standardPrice: {
                value: totalStandardPrice
                  ? retainNumberTwoDecimal(totalStandardPrice ?? 0)
                  : undefined,
                type: change.standardPrice?.type,
              },
            },
          ]);
        }
      }
      //如果修改重量
      if ('weight' in change) {
        values.weightSource = change.weight?.type;
        if (change.weight?.type === PriceType.AUTO) {
          const { goodsCombinationList, priceInfo } =
            form?.getFieldsValue() ?? [];
          const isDetailWeightEmpty = goodsCombinationList?.every((el) =>
            isNil(el.weight),
          );
          //计算价格unitPrice之和
          const totalWeight = isDetailWeightEmpty
            ? undefined
            : goodsCombinationList?.reduce((pre, cur) => {
                pre += Number(cur.weight) * Number(cur.goodsNum) || 0;
                return pre;
              }, 0);
          form.setFieldValue('priceInfo', [
            {
              ...priceInfo?.[0],
              weight: {
                value: totalWeight
                  ? retainNumberSixDecimal(totalWeight ?? 0)
                  : undefined,
                type: change.weight?.type,
              },
            },
          ]);
        }
      }
      if ('price' in change) {
        values.pricingPriceSource = change.price?.priceType;
        //如果切换位自动得时候 需要按照最新得取取值来计算
        if (change.price?.priceType === PriceType.AUTO) {
          //明细数据
          const { goodsCombinationList } = form?.getFieldsValue() ?? [];
          const isDetailPriceEmpty = goodsCombinationList?.every((el) =>
            isNil(el.price),
          );
          //计算价格unitPrice之和
          const totalUnitPrice = isDetailPriceEmpty
            ? undefined
            : goodsCombinationList?.reduce((pre, cur) => {
                pre += Number(cur.price) * Number(cur.goodsNum) || 0;
                return pre;
              }, 0);
          form?.setFieldsValue({
            price: {
              value: isDetailPriceEmpty
                ? undefined
                : retainNumberTwoDecimal(totalUnitPrice ?? 0),
              priceType: change.price?.priceType,
            },
          });
        }
      }

      if ('priceType' in change && change.priceType) {
        // 传递 isDistributionType 参数，确保正确映射
        const backendValue = mapFrontendToBackend(
          change.priceType,
          Boolean(isDistributionType),
        );
        if (isDistributionType) {
          values.disUnitPriceType = backendValue;
        } else {
          values.selfUnitPriceType = backendValue;
        }

        //明细数据
        const { goodsCombinationList } = form?.getFieldsValue() ?? [];
        if (goodsCombinationList?.length) {
          const ids = goodsCombinationList?.map(
            (item) => item.sourceSkuId || item.id,
          );
          const res = await mutateBasicGoodsSkuPrice({
            ids: ids?.join(','),
          });
          //step1:根据返回得list进行对应得修改 首先修改对应id的定价price，标准售价standardPrice，基础分销价basicDistributionPrice、最低售价lowestPrice、固定成本价referenceCost、重量weight等信息
          if (res.success && res.data?.length) {
            newGoodsCombinationList = goodsCombinationList.map((el) => {
              if (ids.includes(el?.sourceSkuId || el.id)) {
                const targetItem = res?.data?.find(
                  (item) => item.id === (el?.sourceSkuId || el.id),
                );
                return {
                  ...el,
                  weight: targetItem?.weight || el?.weight,
                  //定价
                  price: targetItem?.price ?? el?.price,
                  //固定成本
                  referenceCost: targetItem?.referenceCost ?? el?.referenceCost,
                  //标准售价
                  standardPrice: targetItem?.standardPrice ?? el?.standardPrice,
                  //最低售价
                  lowestPrice: targetItem?.lowestPrice ?? el.lowestPrice,
                  //分销价
                  purchasePrice: targetItem?.purchasePrice ?? el.purchasePrice,
                  //基础分销价
                  basicDistributionPrice:
                    targetItem?.basicDistributionPrice ??
                    el.basicDistributionPrice,
                };
              }
              return el;
            });
          }
        }
      }

      if (sysGoodsConfigInfo && Object.keys(values).length > 0) {
        // 调用保存配置的方法
        void goodsChangeConfigSyncSaveUpdate({
          goodsSyncConfigRequest: {
            type: GoodsInfoSyncConfigType.商品,
            id: sysGoodsConfigInfo.id,
            ...values,
          },
        });
      }

      return newGoodsCombinationList;
    },
    [
      sysGoodsConfigInfo,
      goodsChangeConfigSyncSaveUpdate,
      isDistributionType,
      form,
      mutateBasicGoodsSkuPrice,
    ],
  );

  return {
    handleFormValuesChange,
  };
};
