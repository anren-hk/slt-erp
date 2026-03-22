import { FROM_ITEM_ERROR_PLACEHOLDER, type FormInstance } from '@slt/base-ui';
import { isEqual } from 'lodash-es';
import { getImageCheckInfo } from '../utils';

export enum ModuleConfig {
  基础信息 = 'you-zan-basic',
  图文信息 = 'you-zan-image-info',
  价格库存 = 'you-zan-price-stock',
}

export const moduleConfig = Object.entries(ModuleConfig).map(
  ([key, value]) => ({
    moduleId: value,
    moduleName: key,
  }),
);

export const getFieldCheckInfo = (form: FormInstance) => {
  const errorList: Record<
    string,
    Array<{
      name: string;
      error: string[];
    }>
  > = {};

  errorList[ModuleConfig.基础信息] = [];
  errorList[ModuleConfig.图文信息] = [];
  errorList[ModuleConfig.价格库存] = [];

  const fieldsError = form.getFieldsError();

  const titleError = fieldsError.find((error) =>
    isEqual(error.name, ['title']),
  )?.errors;

  const itemNoError = fieldsError.find((error) =>
    isEqual(error.name, ['itemNo']),
  )?.errors;

  const sellPointError = fieldsError.find((error) =>
    isEqual(error.name, ['sellPoint']),
  )?.errors;

  if (titleError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '商品名称',
      error: titleError,
    });
  }

  if (itemNoError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '商品编码',
      error: itemNoError,
    });
  }

  if (sellPointError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '商品卖点',
      error: sellPointError,
    });
  }

  const imagesError = fieldsError.find((error) =>
    isEqual(error.name, ['images']),
  );

  const descImagesError = fieldsError.find((error) =>
    isEqual(error.name, ['descImages']),
  );

  if (imagesError?.errors?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: '商品图片',
      error: getImageCheckInfo(imagesError, form),
    });
  }

  if (descImagesError?.errors?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: '商品详情',
      error: getImageCheckInfo(descImagesError, form),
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

  const skuPriceError = skuErrorList
    .filter((error) => error.name.at(-1) === 'price')
    .map((error) => error.errors)
    .flat();

  const skuQuantityError = skuErrorList
    .filter((error) => error.name.at(-1) === 'quantity')
    .map((error) => error.errors)
    .flat();

  if (skuQuantityError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '库存',
      error: skuQuantityError,
    });
  }

  if (skuPriceError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '价格',
      error: skuPriceError,
    });
  }

  const priceError = fieldsError.find((error) =>
    isEqual(error.name, ['price']),
  )?.errors;

  const originError = fieldsError.find((error) =>
    isEqual(error.name, ['origin']),
  )?.errors;

  const quantityError = fieldsError.find((error) =>
    isEqual(error.name, ['quantity']),
  )?.errors;

  const hideStockError = fieldsError.find((error) =>
    isEqual(error.name, ['hideStock']),
  )?.errors;

  const joinLevelDiscountError = fieldsError.find((error) =>
    isEqual(error.name, ['joinLevelDiscount']),
  )?.errors;

  if (priceError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '价格',
      error: priceError,
    });
  }

  if (originError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '划线价',
      error: originError,
    });
  }

  if (quantityError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '库存',
      error: quantityError,
    });
  }

  if (hideStockError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '库存设置',
      error: hideStockError,
    });
  }

  if (joinLevelDiscountError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '会员折扣',
      error: joinLevelDiscountError,
    });
  }

  return errorList;
};
