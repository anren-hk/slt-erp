import { taoBaoFieldsMap } from '../constants';
import {
  FROM_ITEM_ERROR_PLACEHOLDER,
  interceptExceedFormatter,
  type FormInstance,
} from '@slt/base-ui';
import { parseJSON, type CommonRecord } from '@slt/base-utils';
import type { TaobaoSchemaDTO } from '@slt/services';
import { echoUploadImg, isNilOrEmptyString } from '@slt/utils';
import { isEmpty, isEqual, random, values } from 'lodash-es';
import { v4 as uuidv4 } from 'uuid';
import { formatDesc, getDefaultValueBySku, getImageCheckInfo } from '../utils';

/**
 * 售后服务
 * @description 处理售后服务的类型和值
 */
export const getAfterSaleService = (schemaList: TaobaoSchemaDTO[]) => {
  const warranty = schemaList.find((item) => item.id === 'warranty');
  const sevenDaySupport = schemaList.find(
    (item) => item.id === 'sevenDaySupport',
  );
  const sevenDaySupportRule = sevenDaySupport?.rules.find(
    (rule) => rule.name === 'readOnlyRule',
  );

  const options: any[] = [];

  if (warranty) {
    options.push({
      label: warranty.name,
      value: warranty.id,
    });
  }

  if (sevenDaySupport) {
    options.push({
      label: sevenDaySupport?.name,
      value: sevenDaySupport?.id,
      disabled: sevenDaySupportRule?.value === 'true',
    });
  }

  const value = [];

  if (sevenDaySupportRule?.value === 'true') {
    value.push(sevenDaySupport?.id);
  }

  return {
    options,
    value,
  };
};

const randomSet = new Set<string>();

export const getRandomValue = (): string => {
  const id = `-${random(100000000, 999999999)}`;

  if (randomSet.has(id)) {
    return getRandomValue();
  }

  randomSet.add(id);
  return id;
};

/**
 * 处理淘宝铺货资料详情数据
 */
export const formatDetailData = (
  data: CommonRecord,
  skuNameCutOff: boolean = false,
) => {
  const {
    title,
    stuffStatus,
    globalStock,
    catProp,
    attributes,
    sku,
    barcode,
    desc = '',
    images,
    outerId,
    price,
    quantity,
    saleProp,
    sevenDaySupport,
    warranty,
    ...values
  } = data;

  if (isEmpty(data)) {
    return {};
  }

  const newSaleProp: Record<string, any[]> = {};

  Object.entries((saleProp as CommonRecord) ?? {}).forEach(([key, value]) => {
    newSaleProp[key] = value.map((item: string) => {
      const { inputValue, img } = attributes[item] || {};

      return {
        id: uuidv4(),
        value: item,
        label: skuNameCutOff
          ? interceptExceedFormatter(inputValue, 100)
          : inputValue,
        img: img ? [echoUploadImg(img)] : undefined,
      };
    });
  });

  const newCatPropObj: Record<string, any> = {};
  Object.entries((catProp as CommonRecord) ?? {}).forEach(([key, value]) => {
    const item = attributes[value];

    if (item) {
      newCatPropObj[key] = {
        value,
        label: item.inputValue,
      };
    } else {
      newCatPropObj[key] = value;
    }
  });

  const skuList = sku.map((item: any) => {
    const { props, ...rest } = item;

    const newProps: CommonRecord = {};

    Object.entries((props as CommonRecord) ?? {}).forEach(([key, value]) => {
      const target = newSaleProp[key]?.find(
        (item) => Number(item.value) === Number(value),
      );
      if (target) {
        newProps[key] = target.id;
      }
    });

    return {
      ...rest,
      props: newProps,
    };
  });

  const afterSaleService: string[] = [];

  if (warranty === '1') {
    afterSaleService.push('warranty');
  }

  if (sevenDaySupport === 'true') {
    afterSaleService.push('sevenDaySupport');
  }

  const descList = formatDesc(desc).map((item) => echoUploadImg(item));

  const imageList = Object.entries(images as CommonRecord)
    .map(([key, value]) => ({
      sort: Number(key.replace('images_', '')),
      url: echoUploadImg(value),
    }))
    .toSorted((a, b) => a.sort - b.sort)
    .map((item) => item.url);

  return {
    title,
    stuffStatus: Number(stuffStatus),
    barcode,
    outerId,
    price,
    quantity,
    globalStock: globalStock as CommonRecord,
    afterSaleService,
    descriptionList: descList,
    imageList,
    catProp: newCatPropObj,
    sku: skuList,
    saleProp: newSaleProp,
    ...values,
  };
};

export const getOuterCategoryAttributes = (
  goodsInfo: CommonRecord,
  catProp: TaobaoSchemaDTO[],
) => {
  const data: CommonRecord = {};

  catProp.forEach((item) => {
    const target = taoBaoFieldsMap.find(
      (field) => item.id === field.platformField,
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

    // 是否套装：需要映射枚举
    if (item.id === 'p-122216545') {
      data[item.id] = outerName === 1 ? '21958' : '21959';

      return;
    }

    if (item.type === 'SINGLECHECK') {
      const platformOptions = item.options ?? [];

      const targetValue = platformOptions.find(
        (item) => item.displayName === outerName,
      )?.value;

      if (targetValue) {
        data[item.id] = targetValue;

        return;
      }

      const isCustom = item.rules?.some(
        (field) =>
          field.name === 'valueAttributeRule' && field.value === 'inputValue',
      );

      if (isCustom) {
        data[item.id] = {
          value: getRandomValue(),
          label: outerName,
        };

        return;
      }
    }

    data[item.id] = outerName;
  });

  return data;
};

export const compareArrayIds = (arr1: any[], arr2: any[]) => {
  // 转换成id数组
  const ids1 = new Set(arr1.map((item) => item.id));
  const ids2 = new Set(arr2.map((item) => item.id));

  // 判断长度
  if (ids1.size !== ids2.size) {
    return false;
  }

  // 检查每个id是否都存在
  return [...ids1].every((id) => ids2.has(id));
};

export const getConfigBySchema = (schemaList?: TaobaoSchemaDTO[]) => {
  if (!schemaList) {
    return {
      afterSaleServiceConfig: {
        options: [],
        value: [],
      },
      catPropConfig: [],
      salePropConfig: [],
      skuConfig: [],
    };
  }

  const afterSaleServiceConfig = getAfterSaleService(schemaList);
  const catPropConfig = schemaList.find(
    (item) => item.id === 'catProp',
  )?.fieldList;
  const salePropConfig = schemaList.find(
    (item) => item.id === 'saleProp',
  )?.fieldList;
  const skuConfig = schemaList.find((item) => item.id === 'sku')?.fieldList;
  return {
    afterSaleServiceConfig,
    catPropConfig,
    salePropConfig,
    skuConfig,
  };
};

export const isExistInSku = (
  sku: any[],
  fields: string[],
  ids: (string | undefined)[],
) => {
  return ids.every((id, index) => {
    const fieldValue = fields[index];

    if (!id) {
      return true;
    }

    return sku?.some((item: any) => item.props?.[fieldValue] === id);
  });
};

export enum ModuleConfig {
  商品类目 = 'tao-bao-category',
  基础信息 = 'tao-bao-basic',
  类目属性 = 'tao-bao-category-property',
  销售信息 = 'tao-bao-sales',
  物流服务 = 'tao-bao-logistics',
  图文描述 = 'tao-bao-description',
}

export const moduleConfig = Object.entries(ModuleConfig).map(
  ([key, value]) => ({
    moduleId: value,
    moduleName: key,
  }),
);

export const getFieldCheckInfo = (
  form: FormInstance,
  categoryForm: FormInstance,
  schemaList?: TaobaoSchemaDTO[],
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
  errorList[ModuleConfig.销售信息] = [];
  errorList[ModuleConfig.物流服务] = [];
  errorList[ModuleConfig.图文描述] = [];

  const fieldsError = form.getFieldsError();
  const titleError = fieldsError.find((error) =>
    isEqual(error.name, ['title']),
  )?.errors;

  const stuffStatusError = fieldsError.find((error) =>
    isEqual(error.name, ['stuffStatus']),
  )?.errors;

  const globalStockNavError = fieldsError.find((error) =>
    isEqual(error.name, ['globalStock', 'globalStockNav']),
  )?.errors;

  if (titleError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '商品标题',
      error: titleError,
    });
  }

  if (stuffStatusError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '宝贝类型',
      error: stuffStatusError,
    });
  }

  if (globalStockNavError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '采购地',
      error: globalStockNavError,
    });
  }

  const catPropErrorList = fieldsError.filter(
    (error) => error.name[0] === 'catProp' && error.errors.length,
  );

  catPropErrorList.forEach((error) => {
    const targetName = error.name.at(-1);

    if (targetName) {
      const target = schemaList?.find((item) => item.id === targetName);

      if (target) {
        errorList[ModuleConfig.类目属性].push({
          name: target.name,
          error: error.errors,
        });
      }
    }
  });

  const salePropErrorList = fieldsError.filter(
    (error) => error.name[0] === 'saleProp' && error.errors.length,
  );

  if (salePropErrorList.length) {
    const imageError = salePropErrorList.filter((error) =>
      error.errors.some((item) => item === FROM_ITEM_ERROR_PLACEHOLDER),
    );

    const otherError = salePropErrorList.filter(
      (error) =>
        !error.errors.some((item) => item === FROM_ITEM_ERROR_PLACEHOLDER),
    );

    errorList[ModuleConfig.销售信息].push({
      name: '销售属性',
      error: [
        ...imageError.map((error) => getImageCheckInfo(error, form)).flat(),
        ...otherError.map((error) => error.errors).flat(),
      ],
    });
  }

  const skuErrorList = fieldsError.filter((error) => error.name[0] === 'sku');

  const skuIdError = skuErrorList
    .filter((error) => error.name.at(-1) === 'skuId')
    .map((error) => error.errors)
    .flat();

  const skuStockError = skuErrorList
    .filter((error) => error.name.at(-1) === 'skuStock')
    .map((error) => error.errors)
    .flat();

  const skuPriceError = skuErrorList
    .filter((error) => error.name.at(-1) === 'skuPrice')
    .map((error) => error.errors)
    .flat();

  const skuBarcodeError = skuErrorList
    .filter((error) => error.name.at(-1) === 'skuBarcode')
    .map((error) => error.errors)
    .flat();

  const skuQualityError = skuErrorList
    .filter((error) => error.name.at(-1) === 'skuQuality')
    .map((error) => error.errors)
    .flat();

  if (skuIdError?.length) {
    errorList[ModuleConfig.销售信息].push({
      name: '书链通规格',
      error: skuIdError,
    });
  }

  if (skuStockError?.length) {
    errorList[ModuleConfig.销售信息].push({
      name: '库存',
      error: skuStockError,
    });
  }

  if (skuPriceError?.length) {
    errorList[ModuleConfig.销售信息].push({
      name: '售价',
      error: skuPriceError,
    });
  }

  if (skuBarcodeError?.length) {
    errorList[ModuleConfig.销售信息].push({
      name: '商品条形码',
      error: skuBarcodeError,
    });
  }

  if (skuQualityError?.length) {
    errorList[ModuleConfig.销售信息].push({
      name: 'SKU分类',
      error: skuQualityError,
    });
  }

  const priceError = fieldsError.find((error) =>
    isEqual(error.name, ['price']),
  )?.errors;

  const quantityError = fieldsError.find((error) =>
    isEqual(error.name, ['quantity']),
  )?.errors;

  const outerIdError = fieldsError.find((error) =>
    isEqual(error.name, ['outerId']),
  )?.errors;

  const barcodeError = fieldsError.find((error) =>
    isEqual(error.name, ['barcode']),
  )?.errors;

  if (priceError?.length) {
    errorList[ModuleConfig.销售信息].push({
      name: '一口价',
      error: priceError,
    });
  }

  if (quantityError?.length) {
    errorList[ModuleConfig.销售信息].push({
      name: '总库存',
      error: quantityError,
    });
  }

  if (outerIdError?.length) {
    errorList[ModuleConfig.销售信息].push({
      name: '商家编码',
      error: outerIdError,
    });
  }

  if (barcodeError?.length) {
    errorList[ModuleConfig.销售信息].push({
      name: '商品条形码',
      error: barcodeError,
    });
  }

  const afterSaleServiceError = fieldsError.find((error) =>
    isEqual(error.name, ['afterSaleService']),
  )?.errors;

  if (afterSaleServiceError?.length) {
    errorList[ModuleConfig.物流服务].push({
      name: '售后服务',
      error: afterSaleServiceError,
    });
  }

  const imageListError = fieldsError.find((error) =>
    isEqual(error.name, ['imageList']),
  );

  const descriptionListError = fieldsError.find((error) =>
    isEqual(error.name, ['descriptionList']),
  );

  if (imageListError?.errors?.length) {
    errorList[ModuleConfig.图文描述].push({
      name: '1:1主图',
      error: getImageCheckInfo(imageListError, form),
    });
  }

  if (descriptionListError?.errors?.length) {
    errorList[ModuleConfig.图文描述].push({
      name: '商品详情描述',
      error: getImageCheckInfo(descriptionListError, form),
    });
  }

  return errorList;
};

/**
 * 生成销售属性和SKU列表
 */
export const generateSalePropAndSkuList = (
  distributionSku: {
    distributionSkuName: string;
    distributionSkuId: string;
    imageUrl: string;
    id: string;
  }[],
  newSaleProp: { id: number }[],
  data?: any,
  skuNameCutOff: boolean = false,
) => {
  const salePropList: any[] = [];
  const skuList: any[] = [];

  distributionSku.forEach((item: any) => {
    const value = getRandomValue();
    const uuid = uuidv4();

    const { stock, price } = getDefaultValueBySku(item, data);

    salePropList.push({
      id: uuid,
      value: value,
      label: `${skuNameCutOff
          ? interceptExceedFormatter(item.distributionSkuName, 100)
          : item.distributionSkuName
        }`,
      img: item.imageUrl ? [echoUploadImg(item.imageUrl)] : undefined,
    });

    skuList.push({
      props: {
        [newSaleProp[0].id]: uuid,
      },
      skuId: item.id,
      skuName: item.distributionSkuName,
      skuStock: stock,
      skuPrice: price,
    });
  });

  const priceList = skuList
    .map((item) => item.skuPrice)
    .filter((item) => item !== undefined);

  const minPrice = priceList?.length ? Math.min(...priceList) : undefined;

  return {
    salePropList,
    skuList,
    outerId: distributionSku[0]?.distributionSkuCode,
    minPrice,
  };
};
