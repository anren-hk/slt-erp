import type { UploadFile } from '@slt/base-ui';
import type {
  DistributionDetailDTO,
  DistributionMaterial,
  DistributionPriceExtension,
  DistributionSku,
  GoodsSkuDetailVO,
} from '@slt/services';
import { UploadStatus } from '@slt/upload-core';
import { DistributionGoodsUnionType } from '@slt/utils';
import {
  DataImageNumberType,
  DataSyncStatus,
  DistributionLevel,
  DistributionTypeEnum,
  echoUploadImg,
  GoodsCombineType,
  GoodsInfoSyncConfigField,
} from '@slt/utils';
import { isNil, toNumber } from 'lodash-es';
import { v4 as uuidv4 } from 'uuid';
import type { CalculatePriceValue } from './LevelDistributionPrice';
import type { GoodsStoreInfoFormValues } from './GoodsStoreInfoForm';
import { isEmptyValue, type CommonRecord } from '@slt/base-utils';
import { routerMap } from '@/router/routerMap';

export const formatSubmitData = (values: GoodsStoreInfoFormValues) => {
  const {
    syncSetting,
    mainImage,
    subImage,
    detailImage,
    materialImage,
    mainVideo,
    category,
    specificationDetails,
    shippingTemplate,
    resource,
    ...rest
  } = values;

  const syncSettingValue = syncSetting?.reduce(
    (acc: CommonRecord, item: string) => {
      acc[item] = 1;
      return acc;
    },
    {},
  );

  const distributionMaterials: Array<{
    url: string;
    materialType: DataImageNumberType;
  }> = [];

  if (mainImage) {
    distributionMaterials.push(
      ...mainImage
        .filter((file) => file.status === UploadStatus.Done)
        .map((file, index) => ({
          url: file.url,
          materialType: DataImageNumberType.MainImage,
          orderDesc: index,
        })),
    );
  }

  if (subImage) {
    distributionMaterials.push(
      ...subImage
        .filter((file) => file.status === UploadStatus.Done)
        .map((file, index) => ({
          url: file.url,
          materialType: DataImageNumberType.SubImage,
          orderDesc: index,
        })),
    );
  }

  if (detailImage) {
    distributionMaterials.push(
      ...detailImage
        .filter((file) => file.status === UploadStatus.Done)
        .map((file, index) => ({
          url: file.url,
          materialType: DataImageNumberType.DetailImage,
          orderDesc: index,
        })),
    );
  }

  if (materialImage) {
    distributionMaterials.push(
      ...materialImage
        .filter((file) => file.status === UploadStatus.Done)
        .map((file, index) => ({
          url: file.url,
          materialType: DataImageNumberType.MaterialImage,
          orderDesc: index,
        })),
    );
  }

  if (mainVideo) {
    distributionMaterials.push(
      ...mainVideo
        .filter((file) => file.status === UploadStatus.Done)
        .map((file, index: number) => ({
          url: file.url,
          materialType: DataImageNumberType.MainVideo,
          orderDesc: index,
        })),
    );
  }

  let categoryId = undefined;
  let categoryName = undefined;

  if (category) {
    categoryId = category.key;
    categoryName = category.title;
  }

  let shippingTemplateId = undefined;
  let shippingTemplateName = undefined;

  if (shippingTemplate) {
    shippingTemplateId = shippingTemplate.value;
    shippingTemplateName = shippingTemplate.label;
  }

  const firstMainImg = mainImage?.filter(
    (file) => file.status === UploadStatus.Done,
  )?.[0]?.url;

  const distributionSku = formatSubmitDistributionSku(
    specificationDetails ?? [],
    firstMainImg,
  );

  return {
    ...rest,
    ...syncSettingValue,
    distributionMaterials,
    categoryId,
    categoryName,
    distributionSku,
    shippingTemplateId,
    shippingTemplateName,
    resourceId: resource?.id,
  };
};

export const formatInitialData = (values: DistributionDetailDTO) => {
  const {
    syncItemName,
    syncSpecificationName,
    syncWeight,
    distributionMaterials,
    distributionSku,
    categoryId,
    categoryName,
    shippingTemplateId,
    shippingTemplateName,
    resourceId,
    resourceName,
    ...rest
  } = values;

  const syncSettingValue = [
    'syncStandPrice',
    'syncMinPrice',
    'syncBasicDistributionPrice',
    'syncDistributionPrice',
    GoodsInfoSyncConfigField['商品编码'],
  ];

  if (syncItemName === DataSyncStatus.Sync) {
    syncSettingValue.push('syncItemName');
  }

  if (syncSpecificationName === DataSyncStatus.Sync) {
    syncSettingValue.push('syncSpecificationName');
  }

  if (syncWeight === DataSyncStatus.Sync) {
    syncSettingValue.push('syncWeight');
  }

  const materials = formatMaterials(distributionMaterials);

  let category = undefined;
  if (categoryId && categoryName) {
    category = {
      key: categoryId,
      title: categoryName,
    };
  }

  let shippingTemplate = undefined;
  if (shippingTemplateId && shippingTemplateName) {
    shippingTemplate = {
      value: shippingTemplateId,
      label: shippingTemplateName,
    };
  }

  const specificationDetails = formatInitialDistributionSku(distributionSku);

  return {
    ...rest,
    ...materials,
    syncSetting: syncSettingValue,
    category,
    specificationDetails,
    shippingTemplate,
    resource: resourceId ? { id: resourceId, name: resourceName } : undefined,
  };
};

export const HTTP_REG = /^(http|https):\/\/.+/;
export const PLATFORM_REG =
  /^((http|https):\/\/)+([\w\-.])+\.(tmall|taobao|jd).com/;

export const formatMaterials = (data?: DistributionMaterial[]) => {
  if (!data) {
    return;
  }

  const materials: Record<string, UploadFile[]> = {};

  data
    ?.filter((item) => !!item.url)
    .toSorted((a, b) => {
      const orderDescA = a.orderDesc;
      const orderDescB = b.orderDesc;

      // 如果两个项都有 orderDesc，按 orderDesc 值排序
      if (!isNil(orderDescA) && !isNil(orderDescB)) {
        return orderDescA - orderDescB;
      }

      // 如果只有其中一个有 orderDesc，有值的排在前面
      if (orderDescA !== null) {
        return -1;
      }
      if (orderDescB !== null) {
        return 1;
      }

      // 如果都没有 orderDesc，保持原有顺序
      return 0;
    })
    .forEach((item) => {
      const file = echoUploadImg(item.url as string);

      if (item.materialType === DataImageNumberType.MainImage) {
        if (materials.mainImage) {
          materials.mainImage.push(file);
        } else {
          materials.mainImage = [file];
        }
      }

      if (item.materialType === DataImageNumberType.MainVideo) {
        const videoFile = {
          ...file,
          videoUrl: item.url,
        };

        if (materials.mainVideo) {
          materials.mainVideo.push(videoFile);
        } else {
          materials.mainVideo = [videoFile];
        }
      }

      if (item.materialType === DataImageNumberType.SubImage) {
        if (materials.subImage) {
          materials.subImage.push(file);
        } else {
          materials.subImage = [file];
        }
      }

      if (item.materialType === DataImageNumberType.DetailImage) {
        if (materials.detailImage) {
          materials.detailImage.push(file);
        } else {
          materials.detailImage = [file];
        }
      }

      if (item.materialType === DataImageNumberType.MaterialImage) {
        if (materials.materialImage) {
          materials.materialImage.push(file);
        } else {
          materials.materialImage = [file];
        }
      }
    });

  return materials;
};

export const formatSubmitDistributionSku = (
  specificationDetails?: CommonRecord[],
  firstMainImg?: string,
) => {
  if (!specificationDetails) {
    return;
  }

  return specificationDetails.map((item): DistributionSku => {
    const { key, imageUrl, l1, l2, l3, l4, l5, ...rest } = item;

    const distributionPriceExtensions: DistributionPriceExtension[] = [];

    if (!isNil(l1)) {
      distributionPriceExtensions.push({
        extensionKey: DistributionLevel.L1,
        extensionValue: Number(l1),
      });
    }

    if (!isNil(l2)) {
      distributionPriceExtensions.push({
        extensionKey: DistributionLevel.L2,
        extensionValue: Number(l2),
      });
    }

    if (!isNil(l3)) {
      distributionPriceExtensions.push({
        extensionKey: DistributionLevel.L3,
        extensionValue: Number(l3),
      });
    }

    if (!isNil(l4)) {
      distributionPriceExtensions.push({
        extensionKey: DistributionLevel.L4,
        extensionValue: Number(l4),
      });
    }

    if (!isNil(l5)) {
      distributionPriceExtensions.push({
        extensionKey: DistributionLevel.L5,
        extensionValue: Number(l5),
      });
    }

    return {
      ...rest,
      imageUrl: (imageUrl?.[0]?.url as string) ?? firstMainImg,
      distributionPriceExtensions,
    };
  });
};

export const formatInitialDistributionSku = (
  distributionSku?: DistributionSku[],
) => {
  if (!distributionSku) {
    return;
  }

  return distributionSku.map((item) => {
    const { id, distributionPriceExtensions, imageUrl, ...rest } = item;

    let l1 = undefined;
    let l2 = undefined;
    let l3 = undefined;
    let l4 = undefined;
    let l5 = undefined;

    distributionPriceExtensions?.forEach((extension) => {
      if (extension.extensionKey === DistributionLevel.L1) {
        l1 = extension.extensionValue;
      }

      if (extension.extensionKey === DistributionLevel.L2) {
        l2 = extension.extensionValue;
      }

      if (extension.extensionKey === DistributionLevel.L3) {
        l3 = extension.extensionValue;
      }

      if (extension.extensionKey === DistributionLevel.L4) {
        l4 = extension.extensionValue;
      }

      if (extension.extensionKey === DistributionLevel.L5) {
        l5 = extension.extensionValue;
      }
    });

    return {
      ...rest,
      id,
      key: id ?? uuidv4(),
      imageUrl: imageUrl ? [echoUploadImg(imageUrl)] : undefined,
      l1,
      l2,
      l3,
      l4,
      l5,
    };
  });
};

export const calcPrice = (config: CalculatePriceValue, price: number) => {
  const { percentage, operator, fixedValue } = config;

  if (isNil(percentage) || isNil(operator) || isNil(fixedValue)) {
    return undefined;
  }

  const result =
    ((Math.round(price * 100) / 100) * percentage) / 100 +
    fixedValue * (operator === 1 ? 1 : -1);

  return Number(result.toFixed(2));
};

export const calcPriceByLevelPriceSetting = (
  config: Record<DistributionLevel, CalculatePriceValue>,
  skuList: {
    // 基础分销价
    basicDistributionPrice?: number;
    // 标准售价
    standardPrice?: number;
    // 最低售价
    lowestPrice?: number;
    // 定价
    price?: number;
  }[],
  isAuto?: boolean,
) => {
  const result: Record<string, number | undefined>[] = [];

  skuList.forEach((item) => {
    const { basicDistributionPrice, standardPrice, lowestPrice, price } = item;

    const levelPrice: Record<string, number | undefined> = {};

    Object.entries(config).forEach(([level, value]) => {
      const { basicPrice, fixedValue } = value;

      let levelKey: string;
      switch (level as DistributionLevel) {
        case DistributionLevel.L1:
          levelKey = 'l1';
          break;
        case DistributionLevel.L2:
          levelKey = 'l2';
          break;
        case DistributionLevel.L3:
          levelKey = 'l3';
          break;
        case DistributionLevel.L4:
          levelKey = 'l4';
          break;
        case DistributionLevel.L5:
          levelKey = 'l5';
          break;
      }

      if (!isAuto && basicPrice === 5) {
        // 自动计算时不处理固定值
        levelPrice[levelKey] = fixedValue;
      } else if (basicPrice === 1) {
        // 基础分销价
        levelPrice[levelKey] = !isNil(basicDistributionPrice)
          ? calcPrice(value, basicDistributionPrice)
          : undefined;
      } else if (basicPrice === 3) {
        // 最低售价
        levelPrice[levelKey] = !isNil(lowestPrice)
          ? calcPrice(value, lowestPrice)
          : undefined;
      } else if (basicPrice === 4) {
        // 标准售价
        levelPrice[levelKey] = !isNil(standardPrice)
          ? calcPrice(value, standardPrice)
          : undefined;
      } else if (basicPrice === 6) {
        // 定价
        levelPrice[levelKey] = !isNil(price)
          ? calcPrice(value, price)
          : undefined;
      }
    });

    result.push(levelPrice);
  });

  return result;
};

export const calcRowLevelPrice = (
  key: 'basicDistributionPrice' | 'lowestPrice' | 'standardPrice',
  item: Record<string, number | undefined>,
  config: Record<DistributionLevel, CalculatePriceValue>,
) => {
  const skuPrice: Record<string, number | undefined> = {};

  switch (key) {
    case 'basicDistributionPrice':
      skuPrice.basicDistributionPrice = item.basicDistributionPrice;
      break;
    case 'lowestPrice':
      skuPrice.lowestPrice = item.lowestPrice;
      break;
    case 'standardPrice':
      skuPrice.standardPrice = item.standardPrice;
      break;
  }

  const result = calcPriceByLevelPriceSetting(config, [skuPrice], true);

  Object.entries(result[0]).forEach(([key, val]) => {
    if (typeof val === 'number') {
      item[key] = val;
    }
  });

  return item;
};

export type DistributionSkuType = NonNullable<
  ReturnType<typeof formatInitialDistributionSku>
>[number];

/**
 * 需要比较的字段
 */
const compareDistributionSkuFields: Map<
  keyof DistributionSkuType,
  { type: 'string' | 'number'; precision?: number }
> = new Map([
  ['distributionSkuCode', { type: 'string' }],
  ['distributionSkuName', { type: 'string' }],
  ['weight', { type: 'number', precision: 6 }],
  ['standardPrice', { type: 'number', precision: 2 }],
  ['lowestPrice', { type: 'number', precision: 2 }],
  ['basicDistributionPrice', { type: 'number', precision: 2 }],
  ['l1', { type: 'number', precision: 2 }],
  ['l2', { type: 'number', precision: 2 }],
  ['l3', { type: 'number', precision: 2 }],
  ['l4', { type: 'number', precision: 2 }],
  ['l5', { type: 'number', precision: 2 }],
]);

export const formatSpecValue = (
  value: unknown,
  field: keyof DistributionSkuType,
) => {
  const targetField = compareDistributionSkuFields.get(field);

  if (targetField) {
    const { type, precision } = targetField;

    let formatValue = isEmptyValue(value) ? '空值' : value;

    if (type === 'number') {
      if (!isEmptyValue(value)) {
        formatValue = toNumber(value)?.toFixed(precision);
      }
    }

    return formatValue as string;
  }

  return value as string;
};

export const getDistributionSkuChangeValues = (
  originDistributionSku: DistributionSkuType[],
  targetDistributionSku: DistributionSkuType[],
  importSkuList: Map<string, DistributionSkuType>,
) => {
  const changeValues: Record<
    string,
    Record<string, { oldValue: string | number; newValue: string | number }>
  > = {};

  // 删除数据，但是如果一条数据关联了数据，但是又新增了一条数据有相同关联则不需要显示在删除中
  const deletedItems: DistributionSkuType[] = originDistributionSku.filter(
    (item) =>
      !targetDistributionSku.some((targetItem) => targetItem.id === item.id) &&
      !targetDistributionSku.some(
        (targetItem) => targetItem.goodsSkuId === item.goodsSkuId,
      ),
  );

  // 新增数据需要排除从商品信息自动导入过来的数据,导入数据会有 goodsSkuId 字段
  const newItems: DistributionSkuType[] = targetDistributionSku.filter(
    (item) =>
      !originDistributionSku.some((originItem) => originItem.id === item.id) &&
      !item.goodsSkuId,
  );

  const updatedItems: DistributionSkuType[] = targetDistributionSku
    .filter(
      (item) =>
        originDistributionSku.some((targetItem) => targetItem.id === item.id) ||
        item.goodsSkuId,
    )
    .filter((item) => {
      let originItem = originDistributionSku.find(
        (originItem) => originItem.id === item.id,
      );

      if (
        !originItem &&
        item.goodsSkuId &&
        importSkuList.has(item.goodsSkuId)
      ) {
        originItem = importSkuList.get(item.goodsSkuId);
      }

      let isChanged = false;

      if (originItem) {
        compareDistributionSkuFields.forEach(({ type }, key) => {
          // 如果两个值都为空，则不比较
          if (isEmptyValue(item[key]) && isEmptyValue(originItem[key])) {
            return;
          }

          let isSame = true;

          if (type === 'string') {
            // 字符串直接对比
            isSame = item[key] === originItem[key];
          } else if (type === 'number') {
            // 数字类型转换为数字后对比
            isSame = toNumber(item[key]) === toNumber(originItem[key]);
          }

          if (!isSame) {
            isChanged = true;

            if (item.key) {
              if (!changeValues[item.key]) {
                changeValues[item.key] = {};
              }

              const oldValue = formatSpecValue(originItem[key], key);
              const newValue = formatSpecValue(item[key], key);

              changeValues[item.key][key] = {
                oldValue,
                newValue,
              } as { oldValue: string | number; newValue: string | number };
            }
          }
        });
      }

      return isChanged;
    });

  return {
    newItems,
    deletedItems,
    updatedItems,
    changeValues,
  };
};

export const getGoodsTypeText = (
  type: GoodsCombineType,
  distributionType: DistributionTypeEnum,
) => {
  if (type === GoodsCombineType.组合) {
    if (distributionType === DistributionTypeEnum.Owned) {
      return '自有组合';
    }
    return '分销组合';
  }

  if (distributionType === DistributionTypeEnum.Distribution) {
    return '分销商品';
  }

  return '商品信息';
};

export const SPU_CODE_REPEAT_CODE = 3001;

export const formatGoodsSku = (
  data: GoodsSkuDetailVO & {
    costPrice?: string;
    quantityNo?: string;
  },
): DistributionSkuType => {
  const {
    id,
    specPicUrlList,
    goodsSkuNo,
    goodsSkuName,
    weight,
    lowestPrice,
    standardPrice,
    basicDistributionPrice,
    extensionPriceList,
    costPrice,
    quantityNo,
  } = data;

  let l1 = undefined;
  let l2 = undefined;
  let l3 = undefined;
  let l4 = undefined;
  let l5 = undefined;

  extensionPriceList?.forEach((extension) => {
    if (extension.extensionKey === (DistributionLevel.L1 as string)) {
      l1 = extension.extensionValue;
    }

    if (extension.extensionKey === (DistributionLevel.L2 as string)) {
      l2 = extension.extensionValue;
    }

    if (extension.extensionKey === (DistributionLevel.L3 as string)) {
      l3 = extension.extensionValue;
    }

    if (extension.extensionKey === (DistributionLevel.L4 as string)) {
      l4 = extension.extensionValue;
    }

    if (extension.extensionKey === (DistributionLevel.L5 as string)) {
      l5 = extension.extensionValue;
    }
  });

  return {
    key: uuidv4(),
    goodsSkuId: id,
    distributionSkuCode: goodsSkuNo,
    imageUrl: specPicUrlList?.[0].url
      ? [echoUploadImg(specPicUrlList[0].url)]
      : undefined,
    distributionSkuName: goodsSkuName,
    weight,
    stock: quantityNo,
    costPrice,
    lowestPrice,
    standardPrice,
    basicDistributionPrice,
    l1,
    l2,
    l3,
    l4,
    l5,
  };
};

export const getGoodsDetailRoute = (
  goodsUnionType: DistributionGoodsUnionType,
  id: string,
) => {
  switch (goodsUnionType) {
    case DistributionGoodsUnionType.自有组合: {
      return {
        to: routerMap.combinationGoodsView.route,
        search: {
          id,
        },
      };
    }
    case DistributionGoodsUnionType.分销组合: {
      return {
        to: routerMap.distributionCombinationGoodsView.route,
        search: {
          id,
        },
      };
    }
    case DistributionGoodsUnionType.分销商品: {
      return {
        to: routerMap.distributionGoodsInfoView.route,
        search: {
          goodsId: id,
        },
      };
    }
    case DistributionGoodsUnionType.商品信息: {
      return {
        to: routerMap.goodsInfoView.route,
        search: {
          goodsId: id,
        },
      };
    }
  }
};
