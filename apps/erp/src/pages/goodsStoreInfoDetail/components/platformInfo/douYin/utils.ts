import { FROM_ITEM_ERROR_PLACEHOLDER, type FormInstance } from '@slt/base-ui';
import { douYinFieldsMap } from '../constants';
import type { CommonRecord } from '@slt/base-utils';
import type {
  DdRolloutInvokeListSpuDTO,
  DdRolloutInvokeProductCatPropertyDTO,
  DdRolloutInvokeProductCatRecommendDTO,
  DdRolloutInvokeSpuItem,
  DdRolloutInvokeSpuItemPropertyInfo,
} from '@slt/services';
import { echoUploadImg, isNilOrEmptyString } from '@slt/utils';
import { isEqual } from 'lodash-es';
import { getImageCheckInfo } from '../utils';

export const formatStringToUploadFiles = (value?: string) => {
  return value
    ?.split(',')
    .filter((item) => !!item)
    .map((item) => echoUploadImg(item));
};

export const formatCategoryAttributes = (
  list: DdRolloutInvokeProductCatPropertyDTO[],
  spuItem: DdRolloutInvokeSpuItem,
  goodsInfo?: CommonRecord,
) => {
  const categoryAttributes = spuItem?.propertyInfos?.reduce(
    (acc: CommonRecord, item: DdRolloutInvokeSpuItemPropertyInfo) => {
      const target = list?.find(
        (value) => value.propertyId === item.propertyId,
      );

      if (target?.type === 'text') {
        acc[item.propertyId] = item.propertyValues[0]?.valueName;
      } else if (target?.type === 'select') {
        acc[item.propertyId] = {
          label: item.propertyValues[0]?.valueName,
          value: Number(item.propertyValues[0]?.valueId),
        };
      } else if (target?.type === 'multi_select') {
        acc[item.propertyId] = item.propertyValues.map((value) => ({
          label: value.valueName,
          value: Number(value.valueId),
        }));
      } else if (target?.type === 'timerange') {
        acc[item.propertyId] = item.propertyValues.map(
          (value) => value.valueName,
        );
      } else if (target?.type === 'timestamp') {
        acc[item.propertyId] = item.propertyValues[0]?.valueName;
      }

      return acc;
    },
    {
      '1687': { label: '无品牌', value: 596120136 },
    } as CommonRecord,
  );

  douYinFieldsMap.forEach((item) => {
    const target = list?.find(
      (value) => value.propertyId === item.platformField,
    );

    if (target && isNilOrEmptyString(categoryAttributes[item.platformField])) {
      categoryAttributes[item.platformField] = goodsInfo?.[item.outerField];
    }
  });

  return categoryAttributes;
};

export const formatRecommendCategory = (
  data: DdRolloutInvokeProductCatRecommendDTO[],
) => {
  const list: Array<{ value: string; label: string }>[] = [];

  data?.slice(0, 4).forEach(({ categoryDetail: item }) => {
    const category: Array<{ value: string; label: string }> = [];

    if (item.firstCid !== '0') {
      category.push({
        value: item.firstCid,
        label: item.firstCname,
      });
    }

    if (item.secondCid !== '0') {
      category.push({
        value: item.secondCid,
        label: item.secondCname,
      });
    }

    if (item.thirdCid !== '0') {
      category.push({
        value: item.thirdCid,
        label: item.thirdCname,
      });
    }

    if (item.fourthCid !== '0') {
      category.push({
        value: item.fourthCid,
        label: item.fourthCname,
      });
    }

    list.push(category);
  });

  return list;
};

/**
 * 获取是否展示标准商品
 */
export const getShowStandardGoodsTag = (categoryId: string) => {
  // 20015 书籍/杂志/报纸
  return categoryId === '20015';
};

export const formatISBNGoods = (data?: DdRolloutInvokeListSpuDTO) => {
  const { categoryMap = {}, dataList } = data ?? {};

  return (
    dataList?.map((item) => {
      const isbn = item.propertyInfos.find((info) => info.propertyId === '1618')
        ?.propertyValues[0]?.valueName;

      return {
        ...item,
        isbn,
        categoryList: categoryMap[item.categoryLeafId],
      };
    }) ?? []
  );
};

export enum ModuleConfig {
  商品类目 = 'dou-yin-category',
  基础信息 = 'dou-yin-basic',
  类目属性 = 'dou-yin-category-property',
  图文信息 = 'dou-yin-content',
  价格库存 = 'dou-yin-price',
  服务与履约 = 'dou-yin-service',
}

export const moduleConfig = Object.entries(ModuleConfig).map(
  ([key, value]) => ({
    moduleId: value,
    moduleName: key,
  }),
);

export const getFieldCheckInfo = (
  form: FormInstance,
  categoryAttributes?: DdRolloutInvokeProductCatPropertyDTO[],
) => {
  const errorList: Record<
    string,
    Array<{
      name: string;
      error: string[];
    }>
  > = {};

  errorList[ModuleConfig.商品类目] = [];
  errorList[ModuleConfig.基础信息] = [];
  errorList[ModuleConfig.类目属性] = [];
  errorList[ModuleConfig.图文信息] = [];
  errorList[ModuleConfig.价格库存] = [];
  errorList[ModuleConfig.服务与履约] = [];

  const fieldsError = form.getFieldsError();

  const categoryListError = fieldsError.find((error) =>
    isEqual(error.name, ['categoryList']),
  )?.errors;

  if (categoryListError?.length) {
    errorList[ModuleConfig.商品类目].push({
      name: '商品分类',
      error: categoryListError,
    });
  }

  const nameError = fieldsError.find((error) =>
    isEqual(error.name, ['name']),
  )?.errors;

  if (nameError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '商品标题',
      error: nameError,
    });
  }

  const payTypeError = fieldsError.find((error) =>
    isEqual(error.name, ['payType']),
  )?.errors;

  if (payTypeError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '支付方式',
      error: payTypeError,
    });
  }

  const afterSaleServiceError = fieldsError.find((error) =>
    isEqual(error.name, ['afterSaleService', 'supply_day_return_selector']),
  )?.errors;

  if (afterSaleServiceError?.length) {
    errorList[ModuleConfig.服务与履约].push({
      name: '售后政策',
      error: afterSaleServiceError,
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

  const picListError = fieldsError.find((error) =>
    isEqual(error.name, ['picList']),
  );

  const specNameError = fieldsError.find((error) =>
    isEqual(error.name, ['specName']),
  )?.errors;

  if (specNameError?.length) {
    errorList[ModuleConfig.价格库存].push({
      name: '规格名',
      error: specNameError,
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
      name: '售价',
      error: priceError,
    });
  }

  const whiteBackGroundPicUrlListError = fieldsError.find((error) =>
    isEqual(error.name, ['whiteBackGroundPicUrlList']),
  );

  const descriptionListError = fieldsError.find((error) =>
    isEqual(error.name, ['descriptionList']),
  );

  if (picListError?.errors?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: '主图',
      error: getImageCheckInfo(picListError, form),
    });
  }

  if (whiteBackGroundPicUrlListError?.errors?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: '白底图',
      error: getImageCheckInfo(whiteBackGroundPicUrlListError, form),
    });
  }

  if (descriptionListError?.errors?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: '商品详情',
      error: getImageCheckInfo(descriptionListError, form),
    });
  }

  const categoryAttributesErrorList = fieldsError.filter(
    (error) => error.name[0] === 'categoryAttributes' && error.errors.length,
  );

  categoryAttributesErrorList.forEach((error) => {
    const targetName = error.name.at(-1);

    if (targetName) {
      const target = categoryAttributes?.find(
        (item) => item.propertyId === targetName,
      );

      if (target) {
        errorList[ModuleConfig.类目属性].push({
          name: target.propertyName,
          error: error.errors,
        });
      }
    }
  });

  return errorList;
};
