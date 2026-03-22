import { FROM_ITEM_ERROR_PLACEHOLDER, type FormInstance } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  getPlatformCategoryAttVal,
  type KwaiCategoryPropConfig,
} from '@slt/services';
import type { AddItemPropValue } from './type';
import { isEqual } from 'lodash-es';
import dayjs from 'dayjs';
import { kwaiFieldsMap } from '../constants';
import { getImageCheckInfo } from '../utils';
import { isNilOrEmptyString, PlatformTypeEnum } from '@slt/utils';
import { net } from '@slt/net';

export const importantPropertyIds = [
  102, 3994, 3992, 3991, 3990, 3989, 3762, 3988,
];

export enum ModuleConfig {
  商品类目 = 'kwai-category',
  基础信息 = 'kwai-basic',
  类目属性 = 'kwai-category-property',
  图文信息 = 'kwai-image-info',
  价格库存 = 'kwai-price-stock',
  服务与售后 = 'kwai-more-setting',
}

/** 类目退款规则 */
export enum RefundRuleListEnum {
  支持7天无理由退货 = 1,
  不支持7天无理由退货 = 4,
  支持7天无理由退货_拆封后不支持 = 5,
  支持7天无理由退货_激活后不支持 = 6,
  支持7天无理由退货_安装后不支持 = 7,
  支持7天无理由退货_定制类不支持 = 8,
  支持7天无理由退货_使用后不支持 = 9,
  支持7天无理由退货_开窗后不支持 = 10,
  随时退过期退 = 11,
  过期自动退 = 12,
  不可退 = 13,
}

export const getRefundRuleList = (refundRuleList?: number[]) => {
  if (!refundRuleList?.length) {
    return [];
  }

  return Object.entries(RefundRuleListEnum)
    .filter(([_, value]) => refundRuleList.includes(value as number))
    .map(([key, value]) => ({
      value,
      label: key,
    }));
};

/**
 * https://open.kwaixiaodian.com/zone/new/docs/api?name=open.item.category.config&version=1
 */
export enum PropInputTypeEnum {
  文本 = 'TEXT',
  多选 = 'CHECKBOX',
  数字 = 'NUMBER',
  邮箱 = 'EMAIL',
  时间 = 'DATETIME',
  链接 = 'URL',
  时间段 = 'DATETIMERANGE',
  单选 = 'RADIO',
  图片 = 'IMAGE',
  无效值 = 'INVALID_PROP_INPUT_TYPE',
}

/**
 * https://open.kwaixiaodian.com/zone/new/docs/api?name=open.item.new&version=1
 * itemPropValues.inputType
 */
export enum InputTypeEnum {
  TEXT = 1,
  CHECKBOX = 2,
  NUMBER = 3,
  EMAIL = 4,
  DATETIME = 5,
  URL = 6,
  DATETIMERANGE = 7,
  RADIO = 8,
  IMAGE = 9,
}

export const moduleConfig = Object.entries(ModuleConfig).map(
  ([key, value]) => ({
    moduleId: value,
    moduleName: key,
  }),
);

export const getOuterCategoryAttributes = async (
  goodsInfo: CommonRecord,
  properties: KwaiCategoryPropConfig[],
  categoryId: string,
) => {
  const data: CommonRecord = {};

  for (const item of properties) {
    const target = kwaiFieldsMap.find(
      (field) => item.propId === field.platformField,
    );

    if (!target) {
      continue;
    }

    // 需要映射的数据
    const { outerField } = target;
    const outerName = goodsInfo[outerField];

    if (isNilOrEmptyString(outerName)) {
      continue;
    }

    const { customInput, propInputType } = item;

    // 是否是套装：需要映射枚举
    if (item.propId === 3992) {
      data[item.propId] = {
        value:
          outerName === 1
            ? {
                value: '14473126',
                label: '是',
              }
            : {
                value: '14473226',
                label: '否',
              },
      };

      continue;
    }

    // slt 字数单位为千字，所以需要转换
    if (target.platformField === 2686) {
      if (Number(outerName) > 0) {
        data[item.propId] = {
          value: `${Number(outerName) * 1000}`,
        };
      }

      continue;
    }

    if (propInputType === PropInputTypeEnum.单选) {
      if (customInput) {
        data[item.propId] = {
          value: {
            value: '0',
            label: outerName,
          },
        };
      } else {
        // eslint-disable-next-line no-await-in-loop
        const { data: resData } = await net.fetch(
          getPlatformCategoryAttVal<{
            propValues: { propValue: string; propValueId: string }[];
          }>({
            platformType: PlatformTypeEnum.快手,
            platformCategoryId: categoryId,
            attributeId: item.propId.toString(),
          }),
        );

        if (resData?.propValues) {
          const target = resData.propValues.find(
            (item) => item.propValue === outerName,
          );

          if (target) {
            data[item.propId] = {
              value: {
                value: target.propValueId,
                label: target.propValue,
              },
            };
          }
        }
      }

      continue;
    }

    if (propInputType === PropInputTypeEnum.时间) {
      data[item.propId] = {
        value: dayjs(outerName),
      };

      continue;
    }

    data[item.propId] = {
      value: `${outerName}`,
    };
  }

  return data;
};

export const formatSubmitProperty = (
  data: Record<string, any>,
  config?: KwaiCategoryPropConfig[],
) => {
  if (!config) {
    return;
  }

  const properties: AddItemPropValue[] = [];

  Object.entries(data ?? {}).forEach(([key, value]) => {
    const targetProperty = config.find((item) => item.propId === Number(key));

    if (!targetProperty) {
      return;
    }

    if (isNilOrEmptyString(value?.value)) {
      return;
    }

    const { value: propertyValue, valueUnit } = value;
    const { propId, sortNum, propName, propInputType } = targetProperty;

    const inputType =
      InputTypeEnum[propInputType as keyof typeof InputTypeEnum];

    const property: AddItemPropValue = {
      propId,
      sortNum,
      propName,
      unitPropValueId: valueUnit?.value,
      unitPropValueName: valueUnit?.label,
      inputType,
      propType: 2,
    };

    if (inputType === InputTypeEnum.CHECKBOX) {
      if (Array.isArray(propertyValue)) {
        property.checkBoxPropValuesList = propertyValue.map((item) => ({
          propValueId: item.value,
          propValue: item.label,
        }));
      }
    } else if (inputType === InputTypeEnum.RADIO) {
      if (propertyValue?.value) {
        property.radioPropValue = {
          propValueId: propertyValue.value,
          propValue: propertyValue.label,
        };
      }
    } else if (inputType === InputTypeEnum.DATETIMERANGE) {
      if (Array.isArray(propertyValue)) {
        if (
          propertyValue[0]?.$isDayjsObject &&
          propertyValue[1]?.$isDayjsObject
        ) {
          property.dateRange = {
            startTimeTimestamp: String(propertyValue[0].valueOf()),
            endTimeTimestamp: String(propertyValue[1].valueOf()),
          };
        }
      }
    } else if (inputType === InputTypeEnum.DATETIME) {
      if (propertyValue?.$isDayjsObject) {
        property.datetimeTimestamp = String(propertyValue.valueOf());
      }
    } else {
      property.textPropValue = propertyValue;
    }

    properties.push(property);
  });

  return properties;
};

export const formatInitialProperty = (
  data: AddItemPropValue[],
  config?: KwaiCategoryPropConfig[],
) => {
  const property: CommonRecord = {};

  if (!config) {
    return property;
  }

  data.forEach((value) => {
    const targetProperty = config.find(
      (item) => item.propId === Number(value.propId),
    );

    if (!targetProperty) {
      return;
    }

    const {
      propId,
      unitPropValueId,
      unitPropValueName,
      radioPropValue,
      checkBoxPropValuesList,
      textPropValue,
      datetimeTimestamp,
      dateRange,
    } = value;

    if (radioPropValue) {
      property[propId] = {
        value: {
          value: radioPropValue.propValueId,
          label: radioPropValue.propValue,
        },
      };
    }

    if (checkBoxPropValuesList) {
      property[propId] = {
        value: checkBoxPropValuesList.map((item) => ({
          value: item.propValueId,
          label: item.propValue,
        })),
      };
    }

    if (datetimeTimestamp) {
      property[propId] = {
        value: dayjs(Number(datetimeTimestamp)),
      };
    }

    if (dateRange) {
      property[propId] = {
        value: [
          dayjs(Number(dateRange.startTimeTimestamp)),
          dayjs(Number(dateRange.endTimeTimestamp)),
        ],
      };
    }

    if (textPropValue) {
      property[propId] = {
        value: textPropValue,
      };
    }

    if (property[propId] && unitPropValueId && unitPropValueName) {
      property[propId].valueUnit = {
        value: unitPropValueId,
        label: unitPropValueName,
      };
    }
  });

  return property;
};

export const getFieldCheckInfo = (
  form: FormInstance,
  categoryForm: FormInstance,
  schemaList?: KwaiCategoryPropConfig[],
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
  errorList[ModuleConfig.服务与售后] = [];

  const fieldsError = form.getFieldsError();

  const titleError = fieldsError.find((error) =>
    isEqual(error.name, ['title']),
  )?.errors;

  const shortTitleError = fieldsError.find((error) =>
    isEqual(error.name, ['shortTitle']),
  )?.errors;

  const itemRemarkError = fieldsError.find((error) =>
    isEqual(error.name, ['itemRemark']),
  )?.errors;

  if (titleError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '商品标题',
      error: titleError,
    });
  }

  if (shortTitleError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '商品短标题',
      error: shortTitleError,
    });
  }

  if (itemRemarkError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '商品备注',
      error: itemRemarkError,
    });
  }

  const propertyErrorList = fieldsError.filter(
    (error) => error.name[0] === 'properties' && error.errors.length,
  );

  propertyErrorList.forEach((error) => {
    const targetName = error.name.at(1);

    if (targetName) {
      const target = schemaList?.find(
        (item) => item.propId === Number(targetName),
      );

      if (target) {
        errorList[ModuleConfig.类目属性].push({
          name: target.propName || '',
          error: error.errors,
        });
      }
    }
  });

  const imageUrlsError = fieldsError.find((error) =>
    isEqual(error.name, ['imageUrls']),
  );

  const detailImageUrlsError = fieldsError.find((error) =>
    isEqual(error.name, ['detailImageUrls']),
  );

  const sellingPointError = fieldsError.find((error) =>
    isEqual(error.name, ['sellingPoint']),
  )?.errors;

  if (imageUrlsError?.errors?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: '商品主图',
      error: getImageCheckInfo(imageUrlsError, form),
    });
  }

  if (detailImageUrlsError?.errors?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: '商品详情图',
      error: getImageCheckInfo(detailImageUrlsError, form),
    });
  }

  if (sellingPointError?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: '商品卖点',
      error: sellingPointError,
    });
  }

  const skuPropNameError = fieldsError.find((error) =>
    isEqual(error.name, ['skuPropName']),
  )?.errors;

  if (skuPropNameError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '规格名',
      error: skuPropNameError,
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
      name: '价格',
      error: priceError,
    });
  }

  const refundRuleError = fieldsError.find((error) =>
    isEqual(error.name, ['refundRule']),
  )?.errors;

  const servicePromiseError = fieldsError.find((error) =>
    isEqual(error.name, ['servicePromise']),
  )?.errors;

  const purchaseLimitError = fieldsError.find((error) =>
    isEqual(error.name, ['purchaseLimit']),
  )?.errors;

  const limitCountError = fieldsError.find((error) =>
    isEqual(error.name, ['limitCount']),
  )?.errors;

  if (refundRuleError?.length) {
    errorList[ModuleConfig.服务与售后].push({
      name: '退货规则',
      error: refundRuleError,
    });
  }

  if (servicePromiseError?.length) {
    errorList[ModuleConfig.服务与售后].push({
      name: '服务承诺',
      error: servicePromiseError,
    });
  }

  if (purchaseLimitError?.length) {
    errorList[ModuleConfig.服务与售后].push({
      name: '购买限制',
      error: purchaseLimitError,
    });
  }

  if (limitCountError?.length) {
    errorList[ModuleConfig.服务与售后].push({
      name: '限购数量',
      error: limitCountError,
    });
  }
  return errorList;
};
