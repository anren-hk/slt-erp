import { FROM_ITEM_ERROR_PLACEHOLDER, type FormInstance } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { XiaoHongShuPropertyDTO } from '@slt/services';
import { xhsFieldsMap } from '../constants';
import type { AttributeMap } from './CategoryAttributes';
import { isEqual, isNil } from 'lodash-es';
import { getImageCheckInfo } from '../utils';
import { isNilOrEmptyString } from '@slt/utils';

export enum ModuleConfig {
  商品类目 = 'xiao-hong-shu-category',
  基础信息 = 'xiao-hong-shu-basic',
  类目属性 = 'xiao-hong-shu-category-property',
  图文信息 = 'xiao-hong-shu-image-info',
  价格库存 = 'xiao-hong-shu-price-stock',
  服务信息 = 'xiao-hong-shu-service-info',
}

export const moduleConfig = Object.entries(ModuleConfig).map(
  ([key, value]) => ({
    moduleId: value,
    moduleName: key,
  }),
);

export const getOuterCategoryAttributes = (
  goodsInfo: CommonRecord,
  catProp: XiaoHongShuPropertyDTO[],
  attributeMap: AttributeMap,
) => {
  const data: CommonRecord = {};

  catProp.forEach((item) => {
    const target = xhsFieldsMap.find(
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

    // 额外处理
    if (item.name === '是否套装') {
      data[item.id] = {
        value:
          outerName === 1
            ? '66264eb02c821c0001a3db56'
            : '66264eb02c821c0001a3db57',
        label: outerName === 1 ? '是' : '否',
      };

      return;
    }

    const options = attributeMap[item.id];
    const targetOption = options?.attributeValueV3s?.find(
      (item) => item.valueName === goodsInfo[outerField],
    );

    if (item.inputType === 1) {
      // 单选
      if (targetOption) {
        data[item.id] = {
          value: targetOption.valueId,
          label: targetOption.valueName,
        };
      }

      return;
    }

    if (item.inputType === 2) {
      // 多选
      if (targetOption) {
        data[item.id] = [
          {
            value: targetOption.valueId,
            label: targetOption.valueName,
          },
        ];
      }

      return;
    }

    data[item.id] = outerName;
  });

  return data;
};

export const formatSubmitProperty = (
  data: Record<string, any>,
  config?: XiaoHongShuPropertyDTO[],
) => {
  if (!config) {
    return;
  }

  const attributes: {
    propertyId: string;
    name: string;
    value?: string;
    valueId?: string;
    valueList?: {
      value: string;
      valueId: string;
    }[];
  }[] = [];

  Object.entries(data ?? {}).forEach(([key, value]) => {
    if (isNilOrEmptyString(value)) {
      return;
    }

    const targetProperty = config.find((item) => item.id === key);

    if (!targetProperty) {
      return;
    }

    if (targetProperty.isMulti) {
      if (Array.isArray(value)) {
        attributes.push({
          propertyId: targetProperty.id,
          name: targetProperty.name,
          valueList: value.map((item) => ({
            valueId: item.value,
            value: item.label,
          })),
        });
      }

      return;
    }

    if (targetProperty.inputType === 1) {
      // 单选
      if (!isNil(value)) {
        attributes.push({
          propertyId: targetProperty.id,
          name: targetProperty.name,
          value: value.label,
          valueId: value.value,
        });
      }

      return;
    }

    if (!isNil(value)) {
      attributes.push({
        propertyId: targetProperty.id,
        name: targetProperty.name,
        value: value,
      });
    }
  });

  return attributes;
};

export const formatInitialProperty = (
  data: {
    propertyId: string;
    name: string;
    value?: string;
    valueId?: string;
    valueList?: {
      value: string;
      valueId: string;
    }[];
  }[],
) => {
  const attributes: Record<
    string,
    | string
    | { value: string; label?: string }
    | { value: string; label?: string }[]
  > = {};

  data.forEach((item) => {
    const { propertyId, value, valueId, valueList } = item;

    if (valueList?.length) {
      attributes[propertyId] = valueList.map((item) => ({
        value: item.valueId,
        label: item.value,
      }));

      return;
    }

    if (valueId) {
      attributes[propertyId] = {
        value: valueId,
        label: value,
      };

      return;
    }

    if (value) {
      attributes[propertyId] = value;

      return;
    }
  });

  return attributes;
};

export const getFieldCheckInfo = (
  form: FormInstance,
  categoryForm: FormInstance,
  schemaList?: XiaoHongShuPropertyDTO[],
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
  errorList[ModuleConfig.服务信息] = [];

  const fieldsError = form.getFieldsError();

  const nameError = fieldsError.find((error) =>
    isEqual(error.name, ['name']),
  )?.errors;

  const articleNoError = fieldsError.find((error) =>
    isEqual(error.name, ['articleNo']),
  )?.errors;

  const shippingGrossWeightError = fieldsError.find((error) =>
    isEqual(error.name, ['shippingGrossWeight']),
  )?.errors;

  if (nameError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '商品标题',
      error: nameError,
    });
  }

  if (articleNoError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '货号',
      error: articleNoError,
    });
  }

  if (shippingGrossWeightError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '商品重量',
      error: shippingGrossWeightError,
    });
  }

  const propertyErrorList = fieldsError.filter(
    (error) => error.name[0] === 'attributes' && error.errors.length,
  );

  propertyErrorList.forEach((error) => {
    const targetName = error.name.at(-1);

    if (targetName) {
      const target = schemaList?.find((item) => item.id === targetName);

      if (target) {
        errorList[ModuleConfig.类目属性].push({
          name: target.name || '',
          error: error.errors,
        });
      }
    }
  });

  const imagesError = fieldsError.find((error) =>
    isEqual(error.name, ['images']),
  );

  const transparentImageError = fieldsError.find((error) =>
    isEqual(error.name, ['transparentImage']),
  );

  const imageDescriptionsError = fieldsError.find((error) =>
    isEqual(error.name, ['imageDescriptions']),
  );

  if (imagesError?.errors?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: '主图',
      error: getImageCheckInfo(imagesError, form),
    });
  }

  if (transparentImageError?.errors?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: '透明素材图',
      error: getImageCheckInfo(transparentImageError, form),
    });
  }

  if (imageDescriptionsError?.errors?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: '详情页图片',
      error: getImageCheckInfo(imageDescriptionsError, form),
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

  const barcodeError = skuErrorList
    .filter((error) => error.name.at(-1) === 'barcode')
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
      name: '售价',
      error: priceError,
    });
  }

  if (extPriceError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '市场价',
      error: extPriceError,
    });
  }

  if (barcodeError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '条形码',
      error: barcodeError,
    });
  }

  const freeReturnError = fieldsError.find((error) =>
    isEqual(error.name, ['freeReturn']),
  )?.errors;

  if (freeReturnError?.length) {
    errorList[ModuleConfig.服务信息].push({
      name: '支持7天无理由退货',
      error: freeReturnError,
    });
  }

  return errorList;
};
