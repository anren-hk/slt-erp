import {
  Flex,
  FROM_ITEM_ERROR_PLACEHOLDER,
  Typography,
  type FormInstance,
} from '@slt/base-ui';
import type {
  PddGoodsServiceRule,
  PddProperty,
  PddTwoPiecesDiscountRule,
  PlatformRolloutShopInfoData,
} from '@slt/services';
import {
  calculatePrice,
  getDefaultValueBySku,
  getImageCheckInfo,
} from '../utils';
import type { CommonRecord } from '@slt/base-utils';
import { pddFieldsMap } from '../constants';
import dayjs from 'dayjs';
import { isEqual } from 'lodash-es';
import { isNilOrEmptyString } from '@slt/utils';

export enum ModuleConfig {
  商品类目 = 'pdd-category',
  基础信息 = 'pdd-basic',
  类目属性 = 'pdd-category-property',
  图文信息 = 'pdd-image-info',
  价格库存 = 'pdd-price-stock',
  服务与承诺 = 'pdd-more-setting',
}

export const moduleConfig = Object.entries(ModuleConfig).map(
  ([key, value]) => ({
    moduleId: value,
    moduleName: key,
  }),
);

// isbn 书名 定价 出版社名称 出版时间
export const importantPropertyIds = ['876', '425', '879', '880', '881'];

/**
 * 商品承诺配置
 * @description 如果是显示的，则需要设置为默认值
 */
export const getGoodsServiceConfig = (data?: PddGoodsServiceRule) => {
  const options: {
    value: string;
    label: React.ReactNode;
    required: boolean;
  }[] = [];

  if (!data) {
    return {
      options,
      value: [],
    };
  }

  const { goodsServiceRuleMap } = data;
  // 直接取goodsServiceRuleMap[1]（国内普通商品）
  const goodsServiceRule = goodsServiceRuleMap[1];

  if (goodsServiceRule) {
    const { refundableRule, foltRule } = goodsServiceRule;

    if (refundableRule !== 0) {
      options.push({
        value: 'isRefundable',
        label: (
          <Flex gap={4}>
            7天无理由退货
            <Typography.Text type="secondary" className="leading-8">
              该类商品，必须支持【7天无理由退换货】服务
            </Typography.Text>
          </Flex>
        ),
        // 必选
        required: refundableRule === 2,
      });
    }

    if (foltRule !== 0) {
      options.push({
        value: 'isFolt',
        label: (
          <Flex gap={4}>
            假一赔十
            <Typography.Text type="secondary" className="leading-8">
              该类商品，必须支持假一赔十
            </Typography.Text>
          </Flex>
        ),
        // 必选
        required: foltRule === 2,
      });
    }
  }

  return {
    options,
    // 支持的默认选中
    value: options.map((item) => item.value),
  };
};

/**
 * 满2件折扣配置
 */
export const getTwoPiecesDiscountConfig = (data?: PddTwoPiecesDiscountRule) => {
  return {
    required: data?.ifMustTwoPiecesDiscount || false,
    min: data?.minTwoPiecesDiscount || 0,
    max: data?.maxTwoPiecesDiscount || 100,
  };
};

export const calculateSkuValue = (
  sku: any,
  config?: PlatformRolloutShopInfoData,
) => {
  const { stock, price } = getDefaultValueBySku(sku, config);

  if (!config) {
    return {
      stock,
      price,
      extPrice: undefined,
    };
  }

  const { singleBuyPdgPriceConf, priceRoundOff, priceDecimalPlaces } = config;

  const extPrice = calculatePrice(price, {
    ...singleBuyPdgPriceConf,
    priceRoundOff,
    priceDecimalPlaces,
  });

  return {
    stock,
    price,
    extPrice,
  };
};

export const getOuterCategoryAttributes = (
  goodsInfo: CommonRecord,
  catProp: PddProperty[],
) => {
  const data: CommonRecord = {};

  catProp.forEach((item) => {
    const target = pddFieldsMap.find(
      (field) => item.refPid === field.platformField,
    );

    if (!target) {
      return;
    }

    // 需要映射的数据
    const { outerField } = target;
    const outerName = goodsInfo[outerField];

    if (isNilOrEmptyString(outerName)) {
      return;
    }

    // 是否是套装：需要映射枚举
    if (item.refPid === '878') {
      data[item.refPid] = {
        value:
          outerName === 1
            ? {
                value: '1117763',
                label: '套装',
              }
            : {
                value: '1117764',
                label: '非套装',
              },
      };

      return;
    }

    if (item.values?.length) {
      const targetOption = item.values.find((item) => item.value === outerName);

      if (targetOption) {
        data[item.refPid] = {
          value: {
            value: targetOption.vid,
            label: targetOption.value,
          },
        };
      }

      return;
    }

    if ([5, 7].includes(item.propertyValueType)) {
      data[item.refPid] = {
        value: dayjs(outerName),
      };

      return;
    }

    data[item.refPid] = {
      value: outerName,
    };
  });

  return data;
};

export const formatSubmitProperty = (
  data: Record<string, any>,
  config?: PddProperty[],
) => {
  if (!config) {
    return;
  }

  const properties: {
    refPid: string;
    value: string;
    vid?: string;
    valueUnit?: string;
    forSkuProp?: boolean;
  }[] = [];

  Object.entries(data ?? {}).forEach(([key, value]) => {
    if (isNilOrEmptyString(value?.value)) {
      return;
    }

    const targetProperty = config.find((item) => item.refPid === key);

    if (!targetProperty) {
      return;
    }

    const forSkuProp = targetProperty?.isSku;

    if (targetProperty.chooseMaxNum && targetProperty.chooseMaxNum > 1) {
      // 多选需要额外处理
      if (Array.isArray(value.value)) {
        value.value.forEach((item: any) => {
          properties.push({
            refPid: key,
            vid: item.value,
            value: item.label,
            forSkuProp,
          });
        });
      }

      return;
    }

    if (value.value.value) {
      // 单选
      properties.push({
        refPid: key,
        vid: value.value.value,
        value: value.value.label,
        forSkuProp,
      });

      return;
    }

    let formatDate = 'YYYY-MM-DD';

    if ([7, 8].includes(targetProperty.propertyValueType)) {
      formatDate = 'YYYY-MM';
    }

    if ([5, 7].includes(targetProperty.propertyValueType)) {
      if (value.value?.$isDayjsObject) {
        properties.push({
          refPid: key,
          value: value.value.format(formatDate),
          forSkuProp,
        });
      }

      return;
    }

    if ([6, 8].includes(targetProperty.propertyValueType)) {
      if (
        Array.isArray(value.value) &&
        value.value?.every((item: any) => item.$isDayjsObject)
      ) {
        properties.push({
          forSkuProp,
          refPid: key,
          value: value.value
            .map((item: any) => item.format(formatDate))
            .join(','),
        });
      }

      return;
    }

    properties.push({
      forSkuProp,
      refPid: key,
      value: value.value,
      valueUnit: value.valueUnit,
    });
  });

  return properties;
};

export const formatInitialProperty = (
  data: {
    refPid: string;
    value: string;
    vid?: string;
    valueUnit?: string;
  }[],
  config?: PddProperty[],
) => {
  const property: Record<
    string,
    {
      value:
        | any
        | { label: any; value: string }
        | { label: any; value: string }[];
      valueUnit?: string;
    }
  > = {};

  if (!config) {
    return property;
  }

  data.forEach((value) => {
    const targetProperty = config.find((item) => item.refPid === value.refPid);

    if (!targetProperty) {
      return;
    }

    const forSkuProp = targetProperty?.forSkuProp;
    if (value.vid) {
      if (targetProperty.chooseMaxNum && targetProperty.chooseMaxNum > 1) {
        // 多选则需要处理成数组
        if (
          property[value.refPid]?.value &&
          Array.isArray(property[value.refPid].value)
        ) {
          (
            property[value.refPid].value as Array<{
              label: any;
              value?: string;
              forSkuProp?: boolean;
            }>
          ).push({
            label: value.value,
            value: value.vid,
            forSkuProp: value.forSkuProp,
          });
        } else {
          property[value.refPid] = {
            value: [
              {
                label: value.value,
                value: value.vid,
                forSkuProp: value.forSkuProp,
              },
            ],
          };
        }

        return;
      }

      property[value.refPid] = {
        value: {
          label: value.value,
          value: value.vid,
          forSkuProp: value.forSkuProp,
        },
      };

      return;
    }

    if ([5, 7].includes(targetProperty.propertyValueType)) {
      if (value.value) {
        property[value.refPid] = {
          value: dayjs(value.value),
          forSkuProp: value.forSkuProp,
        };
      }

      return;
    }

    if ([6, 8].includes(targetProperty.propertyValueType)) {
      if (value.value) {
        const arr = value.value.split(',');

        if (arr.length) {
          property[value.refPid] = {
            value: arr.map((item) => dayjs(item)),
            forSkuProp: value.forSkuProp,
          };
        }
      }

      return;
    }

    property[value.refPid] = {
      value: value.value,
      valueUnit: value.valueUnit,
      forSkuProp: value.forSkuProp,
    };
  });

  return property;
};

export const getFieldCheckInfo = (
  form: FormInstance,
  categoryForm: FormInstance,
  schemaList?: PddProperty[],
) => {
  const errorList: Record<
    string,
    Array<{
      name: string;
      error: string[];
    }>
  > = {};

  errorList[ModuleConfig.商品类目] = [];

  const categoryError = categoryForm.getFieldError('categoryList');

  if (categoryError?.length) {
    errorList[ModuleConfig.商品类目].push({
      name: '商品分类',
      error: categoryError,
    });
  }

  errorList[ModuleConfig.基础信息] = [];
  errorList[ModuleConfig.类目属性] = [];
  errorList[ModuleConfig.图文信息] = [];
  errorList[ModuleConfig.价格库存] = [];
  errorList[ModuleConfig.服务与承诺] = [];

  const fieldsError = form.getFieldsError();

  const goodsNameError = fieldsError.find((error) =>
    isEqual(error.name, ['goodsName']),
  )?.errors;

  const outerGoodsIdError = fieldsError.find((error) =>
    isEqual(error.name, ['outerGoodsId']),
  )?.errors;

  if (goodsNameError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '商品标题',
      error: goodsNameError,
    });
  }

  if (outerGoodsIdError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '商品编码',
      error: outerGoodsIdError,
    });
  }

  const propertyErrorList = fieldsError.filter(
    (error) => error.name[0] === 'property' && error.errors.length,
  );

  propertyErrorList.forEach((error) => {
    const targetName = error.name.at(1);

    if (targetName) {
      const target = schemaList?.find((item) => item.refPid === targetName);

      if (target) {
        errorList[ModuleConfig.类目属性].push({
          name: target.name || '',
          error: error.errors,
        });
      }
    }
  });

  const carouselGalleryError = fieldsError.find((error) =>
    isEqual(error.name, ['carouselGallery']),
  );

  const detailGalleryError = fieldsError.find((error) =>
    isEqual(error.name, ['detailGallery']),
  );

  if (carouselGalleryError?.errors?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: '商品轮播图',
      error: getImageCheckInfo(carouselGalleryError, form),
    });
  }

  if (detailGalleryError?.errors?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: '商品详情图',
      error: getImageCheckInfo(detailGalleryError, form),
    });
  }

  const specInfoError = fieldsError.find((error) =>
    isEqual(error.name, ['specInfo']),
  )?.errors;

  if (specInfoError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '规格名',
      error: specInfoError,
    });
  }

  const specListErrorList = fieldsError.filter(
    (error) => error.name[0] === 'specList' && error.errors.length,
  );

  if (specListErrorList.length) {
    const imageError = specListErrorList.filter((error) =>
      error.errors.some((item) => item === FROM_ITEM_ERROR_PLACEHOLDER),
    );

    const otherError = specListErrorList.filter(
      (error) =>
        !error.errors.some((item) => item === FROM_ITEM_ERROR_PLACEHOLDER),
    );

    errorList[ModuleConfig.价格库存].push({
      name: '商品规格',
      error: [
        ...imageError.map((error) => getImageCheckInfo(error, form)).flat(),
        ...otherError.map((error) => error.errors).flat(),
      ],
    });
  }

  const skuErrorList = fieldsError.filter(
    (error) => error.name[0] === 'rolloutSkuList',
  );

  const priceError = skuErrorList
    .filter((error) => error.name.at(-1) === 'price')
    .map((error) => error.errors)
    .flat();

  const extPriceError = skuErrorList
    .filter((error) => error.name.at(-1) === 'extPrice')
    .map((error) => error.errors)
    .flat();

  const quantityError = skuErrorList
    .filter((error) => error.name.at(-1) === 'quantity')
    .map((error) => error.errors)
    .flat();

  const weightError = skuErrorList
    .filter((error) => error.name.at(-1) === 'weight')
    .map((error) => error.errors)
    .flat();

  if (quantityError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '库存',
      error: quantityError,
    });
  }

  if (priceError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '拼单价',
      error: priceError,
    });
  }

  if (extPriceError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '单买价',
      error: extPriceError,
    });
  }

  if (weightError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '重量',
      error: weightError,
    });
  }

  const marketPriceError = fieldsError.find((error) =>
    isEqual(error.name, ['marketPrice']),
  )?.errors;

  const twoPiecesDiscountError = fieldsError.find((error) =>
    isEqual(error.name, ['twoPiecesDiscount']),
  )?.errors;

  if (marketPriceError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '商品参考价',
      error: marketPriceError,
    });
  }

  if (twoPiecesDiscountError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '满件折扣',
      error: twoPiecesDiscountError,
    });
  }

  const goodsTypeError = fieldsError.find((error) =>
    isEqual(error.name, ['goodsType']),
  )?.errors;

  const secondHandError = fieldsError.find((error) =>
    isEqual(error.name, ['secondHand']),
  )?.errors;

  const promiseError = fieldsError.find((error) =>
    isEqual(error.name, ['promise']),
  )?.errors;

  const customerNumError = fieldsError.find((error) =>
    isEqual(error.name, ['customerNum']),
  )?.errors;

  if (goodsTypeError?.length) {
    errorList[ModuleConfig.服务与承诺].push({
      name: '商品类型',
      error: goodsTypeError,
    });
  }

  if (secondHandError?.length) {
    errorList[ModuleConfig.服务与承诺].push({
      name: '是否二手',
      error: secondHandError,
    });
  }

  if (promiseError?.length) {
    errorList[ModuleConfig.服务与承诺].push({
      name: '承诺',
      error: promiseError,
    });
  }

  if (customerNumError?.length) {
    errorList[ModuleConfig.服务与承诺].push({
      name: '拼单要求',
      error: customerNumError,
    });
  }

  return errorList;
};
