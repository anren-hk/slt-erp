import { useFieldCustom } from '@/components/biz';
import { useTabSearchParams } from '@/store/system';
import type { FormInstance } from '@slt/base-ui';
import { net } from '@slt/net';
import { basicGoodsCombinationGoodsInfoId } from '@slt/services';
import {
  DistributionLevel,
  echoUploadImg,
  FieldCustomBusinessType,
} from '@slt/utils';
import { useMount } from 'ahooks';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import { useCallback, useEffect, useState } from 'react';
import type { CombinationGoodsFormData } from '../types';
import { PriceType } from '../components/keyInfo/PriceInput';
import { mapBackendToFrontend } from '../utils/priceTypeMapping';

export const useEchoData = (params: {
  form: FormInstance;
  isDistributionType: boolean;
}) => {
  const { form, isDistributionType } = params;

  const searchParams = useTabSearchParams();

  const id = searchParams.get('id');

  const categoryId = searchParams.get('categoryId');
  const categoryName = searchParams.get('categoryName');

  const [echoData, setEchoData] = useState<
    CombinationGoodsFormData | undefined
  >(undefined);

  const [loading, setLoading] = useState(false);

  const { isLoadingConfig, transformCustomFieldValueDTO } = useFieldCustom(
    FieldCustomBusinessType.商品,
  );

  const handleEchoData = useCallback(
    (values: CombinationGoodsFormData) => {
      const {
        categoryName,
        categoryCode,
        tagInfoList,
        mainPicUrlList,
        goodsCombinationDetailList,
        goodsCombinationExtensionPriceList,
        referenceCost,
        standardPrice,
        weight,
        basicDistributionPrice,
        detailPicInfoList,
        pricingPrice,
        pricingPriceSource,
        referenceCostSource,
        weightSource,
        standardPriceSource,
        bookCategoryId,
        bookCategoryName,
        unitPriceType,
        resourceId,
        resourceName,
        skuSupplierInfoList,
        customFieldValueList,
        minimumPrice,
        ...rest
      } = values;

      const valueSet = new Set();
      const newSupplierList = skuSupplierInfoList?.map((item) => ({
        label: item.supplierName,
        value: item.supplierId,
        key: item.supplierId,
      }));

      const uniqueList = newSupplierList?.filter((item) => {
        if (!valueSet.has(item.value)) {
          valueSet.add(item.value);
          return true;
        }
        return false;
      });
      const l1 = goodsCombinationExtensionPriceList?.find(
        (ext) => ext.extensionKey === DistributionLevel.L1,
      )?.extensionValue;

      const l2 = goodsCombinationExtensionPriceList?.find(
        (ext) => ext.extensionKey === DistributionLevel.L2,
      )?.extensionValue;

      const l3 = goodsCombinationExtensionPriceList?.find(
        (ext) => ext.extensionKey === DistributionLevel.L3,
      )?.extensionValue;

      const l4 = goodsCombinationExtensionPriceList?.find(
        (ext) => ext.extensionKey === DistributionLevel.L4,
      )?.extensionValue;

      const l5 = goodsCombinationExtensionPriceList?.find(
        (ext) => ext.extensionKey === DistributionLevel.L5,
      )?.extensionValue;

      const newValue = {
        ...rest,
        resource: resourceId
          ? {
              id: resourceId,
              name: resourceName,
            }
          : undefined,
        referenceCost: {
          priceType: referenceCostSource ?? PriceType.AUTO,
          value: referenceCost ?? undefined,
        },
        price: {
          priceType: pricingPriceSource ?? PriceType.AUTO,
          value: pricingPrice ? Number(pricingPrice) : undefined,
        },
        bookCategory: bookCategoryId
          ? {
              key: bookCategoryId,
              label: bookCategoryName,
            }
          : undefined,
        priceType: mapBackendToFrontend(unitPriceType, isDistributionType),
        category:
          // 分类不为未分类
          categoryCode !== '-2'
            ? { label: categoryName, value: categoryCode }
            : undefined,
        tagInfoList: tagInfoList?.map((item) => ({
          label: item?.productTagName,
          value: item?.productTagId,
        })),
        mainPicUrlList: mainPicUrlList?.map((item) => {
          return echoUploadImg(item?.url ?? '');
        }),
        detailPicInfoList: detailPicInfoList?.map((item) => {
          return echoUploadImg(item.url ?? '');
        }),
        goodsCombinationList: goodsCombinationDetailList?.map(
          (item, index: number) => {
            return {
              ...item,
              ...(!isNil(item.apportionmentRatio)
                ? {
                    apportionmentRatio: Number(item.apportionmentRatio).toFixed(
                      2,
                    ),
                  }
                : {}),
              goodsId: item.sourceSpuId,
              tempId: dayjs().valueOf() + index,
              gift: Boolean(item.gift),
              price: item.pricingPrice,
              lowestPrice: item?.minimumPrice,
              weight: item.weight,
              quantityNo: item.realStockNum,
            };
          },
        ),
        supplierList: uniqueList?.length ? uniqueList : [],
        priceInfo: [
          {
            weight: {
              type: weightSource ?? PriceType.AUTO,
              value: weight ? Number(weight) : undefined,
            },
            standardPrice: {
              type: standardPriceSource ?? PriceType.AUTO,
              value: standardPrice ? Number(standardPrice) : undefined,
            },
            minimumPrice: minimumPrice || undefined,
            basicDistributionPrice: basicDistributionPrice
              ? Number(basicDistributionPrice)
              : undefined,
            l1: l1 ? Number(l1) : undefined,
            l2: l2 ? Number(l2) : undefined,
            l3: l3 ? Number(l3) : undefined,
            l4: l4 ? Number(l4) : undefined,
            l5: l5 ? Number(l5) : undefined,
          },
        ],
        customFieldValueRequestMap: transformCustomFieldValueDTO(
          customFieldValueList,
          true,
        ),
      };
      setEchoData(newValue);
    },
    [isDistributionType, transformCustomFieldValueDTO],
  );

  const fetchData = useCallback(async () => {
    if (id) {
      setLoading(true);
      const res = await net
        .fetch(basicGoodsCombinationGoodsInfoId({ id }))
        .finally(() => {
          setLoading(false);
        });
      if (res.success) {
        handleEchoData(res.data as CombinationGoodsFormData);
      }

      setLoading(false);
    }
  }, [id, handleEchoData]);

  useEffect(() => {
    if (!isLoadingConfig) {
      void fetchData();
    }
  }, [fetchData, isLoadingConfig]);

  useEffect(() => {
    echoData && form.resetFields();
  }, [echoData, form]);

  useMount(() => {
    if (categoryId && categoryName) {
      form.setFieldValue('category', {
        label: categoryName,
        value: categoryId,
      });
    }
  });

  return { echoData, loading };
};
