import {
  FROM_ITEM_ERROR_PLACEHOLDER,
  type FormInstance,
  type FormItemConfigDTO,
  type FormItemConfigType,
  type FormItemProps,
  type ItemUpdateConfig,
  type UploadFile,
} from '@slt/base-ui';
import type {
  PlatformRolloutShopInfoData,
  PriceConf,
  TaobaoDependGroup,
  TaobaoSchemaDTO,
} from '@slt/services';
import { UploadStatus } from '@slt/upload-core';
import { isNil } from 'lodash-es';

/**
 * 计算价格
 */
export const calculatePrice = (
  price: number | undefined,
  config: PriceConf & {
    priceRoundOff: number;
    priceDecimalPlaces: number;
  },
) => {
  const {
    priceProportion,
    priceExtraType,
    priceExtraValue,
    priceRoundOff,
    priceDecimalPlaces,
  } = config;
  // 售价
  let value: number | undefined;

  if (price && priceProportion !== undefined && priceExtraValue !== undefined) {
    const calcPrice =
      price * (priceProportion / 100) +
      priceExtraValue * (priceExtraType === 1 ? 1 : -1);

    if (priceRoundOff === 2) {
      value = Number(calcPrice.toFixed(0));
    } else {
      value = Number(calcPrice.toFixed(priceDecimalPlaces));
    }
  }

  return value;
};

/**
 * 根据sku获取默认值
 * @description 获取售价和库存
 */
export const getDefaultValueBySku = (
  sku: any,
  config?: PlatformRolloutShopInfoData,
) => {
  if (!config) {
    return {
      price: undefined,
      stock: undefined,
    };
  }

  const {
    stockValue,
    stockCustomCount,
    pdgPriceConf,
    priceRoundOff,
    priceDecimalPlaces,
  } = config;

  const { priceType } = pdgPriceConf ?? {};

  // 库存
  const stock =
    stockValue === 1 ? (sku.stock as number | undefined) : stockCustomCount;

  let field = '';

  switch (priceType) {
    case 1:
      field = 'standardPrice';
      break;
    case 2:
      field = 'basicDistributionPrice';
      break;
    case 3:
      field = 'costPrice';
      break;
    case 4:
      field = 'lowestPrice';
      break;
    case 6:
      field = 'pricingPrice';
      break;
  }

  const price = calculatePrice(sku[field], {
    ...pdgPriceConf,
    priceRoundOff,
    priceDecimalPlaces,
  });

  return {
    price,
    stock,
  };
};

export const getImageCheckInfo = (
  filedError: {
    name: (string | number)[];
    errors: string[];
  },
  form: FormInstance,
  placeholder = FROM_ITEM_ERROR_PLACEHOLDER,
) => {
  const errorSet = new Set<string>();

  if (filedError.errors?.some((error) => error === placeholder)) {
    const list = form.getFieldValue(filedError.name);

    list?.forEach((value: any) => {
      const imageError = value?.checkedInfo?.errorList;

      if (imageError?.length) {
        imageError.forEach((error: string) => {
          errorSet.add(error);
        });
      }
    });
  }

  const checkError = Array.from(errorSet).join('、');

  return filedError.errors?.map((error) => {
    if (error === placeholder) {
      return checkError;
    }

    return error;
  });
};

/**
 * 处理详情图
 * @description 数据存储是富文本，需要提前图片
 */
export const formatDesc = (htmlString?: string) => {
  if (!htmlString) {
    return [];
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, 'text/html');
  const imgs = doc.querySelectorAll('img');

  return Array.from(imgs).map((img) => img.src);
};

/**
 * 处理图片到html字符串
 */
export const formatImageToHtml = (imageList?: UploadFile[]) => {
  if (!imageList?.length) {
    return;
  }

  const urlList = imageList
    .filter((item) => item.status === UploadStatus.Done && item.url)
    .map((item) => item.url);

  return `<p>${urlList.map((url) => `<img src="${url}" alt="" data-href="" style="" />`).join('')}</p>`;
};

export const checkFieldShouldShow = (
  dependGroupConfig: TaobaoDependGroup,
  data: Record<string, any>,
  schemaList: TaobaoSchemaDTO[],
): boolean => {
  const { dependExpressList, operator } = dependGroupConfig;

  const disableList: boolean[] = dependExpressList.map((item) => {
    const { fieldId, value, symbol } = item;
    const targetValue = data[fieldId];

    const targetOptions =
      schemaList
        .find((it) => item.fieldId === fieldId)
        ?.options?.map((it) => it.value) ?? [];

    switch (symbol) {
      case 'is null': {
        return !data[fieldId];
      }
      case '==': {
        return targetValue === value;
      }
      case '!=': {
        return targetValue !== value;
      }
      case '>': {
        return targetValue > value;
      }
      case '<': {
        return targetValue < value;
      }
      case '>=': {
        return targetValue >= value;
      }
      case '<=': {
        return targetValue <= value;
      }
      case 'contains': {
        return targetValue?.includes(value);
      }
      case 'not contains': {
        return !targetValue?.includes(value);
      }
      case 'this field’s value in fieldOptions': {
        return targetOptions.includes(targetValue);
      }
      case 'this field’s value not in fieldOptions': {
        return !targetOptions.includes(targetValue);
      }
    }
  });

  // true表示该field可忽略
  let disableRule = true;

  if (operator === 'and') {
    disableRule = disableList.every(Boolean);
  } else {
    disableRule = disableList.some(Boolean);
  }

  return !disableRule;
};

/**
 * 处理淘宝、天猫的 schema
 */
export const formatSchemaToFormItem = (
  fieldName: string[],
  schemaData: TaobaoSchemaDTO,
  schemaList: TaobaoSchemaDTO[],
  config?: {
    formItemProps?: FormItemProps<any>;
    shouldUpdate?: boolean;
  },
): FormItemConfigDTO => {
  const { id, name, rules, type, options } = schemaData;

  let valueType: FormItemConfigType = 'input';

  if (['MULTICHECK', 'SINGLECHECK'].includes(type)) {
    valueType = 'select';
  }

  const required = rules.some(
    (item) => item.name === 'requiredRule' && item?.value === 'true',
  );

  const fieldOptions = ['MULTICHECK', 'SINGLECHECK'].includes(type)
    ? options?.map((item) => ({ label: item.displayName, value: item.value }))
    : [];

  let mode: string | undefined = undefined;

  if (type === 'MULTICHECK') {
    mode = 'multiple';
  }

  let maxLength: number | undefined = undefined;
  let minLength: number | undefined = undefined;

  if (['INPUT', 'MULTIINPUT'].includes(type)) {
    const maxLengthRule = rules.find((item) => item.name === 'maxLengthRule');
    const minLengthRule = rules.find((item) => item.name === 'minLengthRule');

    maxLength = maxLengthRule?.value ? Number(maxLengthRule.value) : undefined;
    minLength = minLengthRule?.value ? Number(minLengthRule.value) : undefined;

    if (id === 'prop_24229') {
      // 品牌 最长长度 100个字符（50个汉字）
      valueType = 'specialCountsInput';
      maxLength = 100;
    }

    if (maxLengthRule?.unit === 'byte') {
      valueType = 'specialCountsInput';
    }
  }

  let maxCount: number | undefined = undefined;

  if (type === 'MULTICHECK') {
    const maxCountRule = rules.find((item) => item.name === 'maxItemsRule');
    maxCount = maxCountRule?.value ? Number(maxCountRule.value) : undefined;
  }

  let itemUpdateConfig: ItemUpdateConfig | undefined = undefined;

  const disableRule = rules.find((item) => item.name === 'disableRule');

  if (disableRule?.value === 'true' && disableRule?.dependGroup) {
    itemUpdateConfig = {
      showCondition: disableRule.dependGroup.dependExpressList.map((item) => ({
        fieldKey: [...fieldName, item.fieldId],
        isSameValue: (getFieldValue) => {
          const data = getFieldValue([...fieldName]) ?? {};

          return checkFieldShouldShow(
            disableRule.dependGroup,
            data,
            schemaList,
          );
        },
      })),
    };

    if (!isNil(config?.shouldUpdate)) {
      itemUpdateConfig.shouldUpdate = config.shouldUpdate;
    }
  }

  return {
    type: valueType,
    formItemProps: {
      ...config?.formItemProps,
      label: name,
      name: [...fieldName, id],
      rules: required ? [{ required: true, message: `${name}不能为空` }] : [],
    },
    fieldProps: {
      options: fieldOptions,
      allowClear: valueType === 'select' ? true : undefined,
      mode,
      maxLength,
      minLength,
      showSearch: valueType === 'select' ? true : undefined,
      showCount: maxLength !== undefined,
      maxTagCount: mode === 'multiple' ? 'responsive' : undefined,
      maxCount: mode === 'multiple' ? maxCount : undefined,
    },
    itemUpdateConfig,
  };
};

/**
 * 笛卡尔积
 */
export const cartesian = (arrays: string[][]) => {
  // 如果所有数组都为空,返回空数组
  if (arrays.every((arr) => arr.length === 0)) {
    return [];
  }

  // 将空数组转换为包含undefined的数组
  const processed = arrays.map((arr) => (arr.length === 0 ? [undefined] : arr));

  return processed.reduce(
    (acc, curr) => {
      // 如果是第一个数组
      if (acc.length === 0) {
        return curr.map((x) => [x]);
      }

      return acc.flatMap((x) => curr.map((y) => [...x, y]));
    },
    [] as (string | undefined)[][],
  );
};

/**
 * 根据销售属性过滤SKU列表中的props
 * @param skuList SKU列表
 * @param saleAttribute 销售属性列表
 * @returns 过滤后的SKU列表
 */
export const filterSkuPropsBySaleAttribute = (
  skuList: any[],
  saleAttribute: string[],
) => {
  return skuList.map((sku) => {
    // 创建新的props对象，只包含在saleAttribute中的属性
    const filteredProps: Record<string, any> = {};

    if (sku.props) {
      Object.keys(sku.props).forEach((propKey) => {
        if (saleAttribute.includes(propKey)) {
          filteredProps[propKey] = sku.props[propKey];
        }
      });
    }

    // 返回新的SKU对象，使用过滤后的props
    return {
      ...sku,
      props: filteredProps,
    };
  });
};
