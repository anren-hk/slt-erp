import { FROM_ITEM_ERROR_PLACEHOLDER, type FormInstance } from '@slt/base-ui';
import { isEqual, isNil } from 'lodash-es';
import { weiXinFieldsMap } from '../constants';
import type { CommonRecord } from '@slt/base-utils';
import type { WeiXinAttrList } from '@slt/services';
import { InputTypeEnum } from './type';
import { getImageCheckInfo } from '../utils';
import { isNilOrEmptyString } from '@slt/utils';

export enum ModuleConfig {
  商品类目 = 'wei-xin-category',
  基础信息 = 'wei-xin-basic',
  类目属性 = 'wei-xin-category-property',
  图文信息 = 'wei-xin-image-info',
  价格库存 = 'wei-xin-price-stock',
  更多设置 = 'wei-xin-more-setting',
}

export const moduleConfig = Object.entries(ModuleConfig).map(
  ([key, value]) => ({
    moduleId: value,
    moduleName: key,
  }),
);

/**
 * 图书版权页资质 ID
 * @description 目前写死，后续需要根据实际情况调整
 */
export const productQuaId = '1111485';

export const periodTypeOptions = [
  {
    label: '每日',
    value: 1,
    description: '每日0:00刷新限购数量。',
  },
  {
    label: '每周',
    value: 2,
    description: '每周一0:00刷新限购数量。',
  },
  {
    label: '每月',
    value: 3,
    description: '每月1日0:00刷新限购数量。',
  },
  {
    label: '每年',
    value: 4,
    description: '每年1月1日0:00刷新限购数量。',
  },
];

// 转义特殊字符
export const escapeRegExp = (str: string) =>
  str.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');

/**
 * 目前只有文本输入内容
 */
export const getOuterCategoryAttributes = (
  goodsInfo: CommonRecord,
  properties: WeiXinAttrList[],
) => {
  const data: CommonRecord = {};

  properties.forEach((item) => {
    const target = weiXinFieldsMap.find(
      (field) => item.name === field.platformField,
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

    // 额外处理字段
    if (item.name === '是否套装') {
      data[item.name] = {
        value: outerName ? '套装' : '非套装',
      };

      return;
    }

    data[item.name] = {
      value: outerName,
    };
  });

  return data;
};

export const formatSubmitProperty = (
  data: Record<string, any>,
  config?: WeiXinAttrList[],
) => {
  if (!config) {
    return;
  }

  const properties: {
    attrKey: string;
    attrValue: string;
  }[] = [];

  Object.entries(data ?? {}).forEach(([key, value]) => {
    if (isNilOrEmptyString(value?.value)) {
      return;
    }

    const targetProperty = config.find((item) => item.name === key);

    if (!targetProperty) {
      return;
    }

    const type = targetProperty.typeV2 as InputTypeEnum;

    if (type === InputTypeEnum.SelectMany) {
      if (value.value.length) {
        properties.push({
          attrKey: key,
          attrValue: value.value.join(';'),
        });
      }

      return;
    }

    if (
      [InputTypeEnum.IntegerUnit, InputTypeEnum.Decimal4Unit].includes(type)
    ) {
      // 单位与数值使用空格隔开
      properties.push({
        attrKey: key,
        attrValue: `${value.value} ${value.valueUnit}`,
      });

      return;
    }

    properties.push({
      attrKey: key,
      attrValue: value.value,
    });
  });

  return properties;
};

export const formatInitialProperty = (
  data: {
    attrKey: string;
    attrValue: string;
  }[],
  config?: WeiXinAttrList[],
) => {
  const property: Record<
    string,
    {
      value: any;
      valueUnit?: string;
    }
  > = {};

  if (!config) {
    return property;
  }

  data.forEach((value) => {
    const targetProperty = config.find((item) => item.name === value.attrKey);

    if (!targetProperty) {
      return;
    }

    const type = targetProperty.typeV2 as InputTypeEnum;

    if ([InputTypeEnum.IntegerUnit, InputTypeEnum.IntegerUnit].includes(type)) {
      const [val, valueUnit] = value.attrValue.split(' ');

      if (!isNil(val)) {
        property[value.attrKey] = {
          value: val,
          valueUnit,
        };
      }

      return;
    }

    if (type === InputTypeEnum.SelectMany) {
      property[value.attrKey] = {
        value: value.attrValue.split(';'),
      };

      return;
    }

    property[value.attrKey] = {
      value: value.attrValue,
    };
  });

  return property;
};

export const getFieldCheckInfo = (
  form: FormInstance,
  categoryForm: FormInstance,
  schemaList?: WeiXinAttrList[],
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
  errorList[ModuleConfig.更多设置] = [];

  const fieldsError = form.getFieldsError();

  const titleError = fieldsError.find((error) =>
    isEqual(error.name, ['title']),
  )?.errors;

  const spuCodeError = fieldsError.find((error) =>
    isEqual(error.name, ['spuCode']),
  )?.errors;

  const subTitleError = fieldsError.find((error) =>
    isEqual(error.name, ['subTitle']),
  )?.errors;

  if (titleError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '商品标题',
      error: titleError,
    });
  }

  if (spuCodeError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '商品编码',
      error: spuCodeError,
    });
  }

  if (subTitleError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '商品描述',
      error: subTitleError,
    });
  }

  const propertyErrorList = fieldsError.filter(
    (error) => error.name[0] === 'properties' && error.errors.length,
  );

  propertyErrorList.forEach((error) => {
    const targetName = error.name.at(1);

    if (targetName) {
      const target = schemaList?.find((item) => item.name === targetName);

      if (target) {
        errorList[ModuleConfig.类目属性].push({
          name: target.name || '',
          error: error.errors,
        });
      }
    }
  });

  const headImgListError = fieldsError.find((error) =>
    isEqual(error.name, ['headImgList']),
  );

  const descInfoImgListError = fieldsError.find((error) =>
    isEqual(error.name, ['descInfoImgList']),
  );

  const descInfoDescError = fieldsError.find((error) =>
    isEqual(error.name, ['descInfoDesc']),
  )?.errors;

  if (headImgListError?.errors?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: '商品图片',
      error: getImageCheckInfo(headImgListError, form),
    });
  }

  if (descInfoImgListError?.errors?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: '商品详情图',
      error: getImageCheckInfo(descInfoImgListError, form),
    });
  }

  if (descInfoDescError?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: '商品详细介绍',
      error: descInfoDescError,
    });
  }

  const skuAttrKeyError = fieldsError.find((error) =>
    isEqual(error.name, ['skuAttrKey']),
  )?.errors;

  if (skuAttrKeyError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '规格名',
      error: skuAttrKeyError,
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

  const quantityError = skuErrorList
    .filter((error) => error.name.at(-1) === 'quantity')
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
      name: '售卖价',
      error: priceError,
    });
  }

  const sevenDayReturnError = fieldsError.find((error) =>
    isEqual(error.name, ['sevenDayReturn']),
  )?.errors;

  const aftersaleDescNewError = fieldsError.find((error) =>
    isEqual(error.name, ['aftersaleDescNew']),
  )?.errors;

  const productQuaListError = fieldsError.find((error) =>
    isEqual(error.name, ['productQuaList']),
  );

  const purchaseLimitError = fieldsError.find((error) =>
    isEqual(error.name, ['purchaseLimit']),
  )?.errors;

  const periodTypeError = fieldsError.find((error) =>
    isEqual(error.name, ['periodType']),
  )?.errors;

  const limitedBuyNumError = fieldsError.find((error) =>
    isEqual(error.name, ['limitedBuyNum']),
  )?.errors;

  if (sevenDayReturnError?.length) {
    errorList[ModuleConfig.更多设置].push({
      name: '无理由退货',
      error: sevenDayReturnError,
    });
  }

  if (aftersaleDescNewError?.length) {
    errorList[ModuleConfig.更多设置].push({
      name: '售后说明',
      error: aftersaleDescNewError,
    });
  }

  if (productQuaListError?.errors?.length) {
    errorList[ModuleConfig.更多设置].push({
      name: '图书版权页',
      error: getImageCheckInfo(productQuaListError, form),
    });
  }

  if (purchaseLimitError?.length) {
    errorList[ModuleConfig.更多设置].push({
      name: '购买限制',
      error: purchaseLimitError,
    });
  }

  if (periodTypeError?.length) {
    errorList[ModuleConfig.更多设置].push({
      name: '购买限制',
      error: periodTypeError,
    });
  }

  if (limitedBuyNumError?.length) {
    errorList[ModuleConfig.更多设置].push({
      name: '购买限制',
      error: limitedBuyNumError,
    });
  }

  return errorList;
};
