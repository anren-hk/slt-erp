import {
  FROM_ITEM_ERROR_PLACEHOLDER,
  type FormInstance,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { isEqual } from 'lodash-es';
import { jdFieldsMap } from '../constants';
import { ValueTypeEnum } from './useJDcategoryGenLogic';
import dayjs from 'dayjs';
import { getImageCheckInfo } from '../utils';
import { isNilOrEmptyString } from '@slt/utils';
import {
  JDCategoryAttributeType,
  type JDCategoryAttribute,
} from '@slt/services';
export enum ModuleConfig {
  商品类目 = 'jing-dong-category',
  基础信息 = 'jing-dong-basic',
  类目属性 = 'jing-dong-category-property',
  图文信息 = 'jing-dong-image-info',
  销售属性 = 'jing-dong-sale-property',
  售后物流及其他 = 'jing-dong-after-sale-logistics',
}

export const moduleConfig = Object.entries(ModuleConfig).map(
  ([key, value]) => ({
    moduleId: value,
    moduleName: key,
  }),
);

/**
 * 京东返回的类目属性会根据类目ID变化，所以根据name匹配
 */
export const getOuterCategoryAttributes = (
  goodsInfo: CommonRecord,
  catProp: FormItemConfigDTO[],
) => {
  const data: CommonRecord = {};

  catProp.forEach((item) => {
    const id = item.formItemProps?.name?.at(-1);
    const label = item.formItemProps?.label;

    const target = jdFieldsMap.find((field) => label === field.platformName);

    if (!target) {
      return;
    }

    // 需要映射的数据
    const { outerField } = target;
    const outerName = goodsInfo[outerField];

    if (isNilOrEmptyString(outerName)) {
      return;
    }

    // slt 字数单位为千字，所以需要转换
    if (target.platformName === '字数') {
      if (Number(outerName) > 0) {
        data[id] = `${Number(outerName) * 1000}`;
      }

      return;
    }

    if (item.type === ValueTypeEnum.日期) {
      data[id] = dayjs(outerName);

      return;
    }

    if (item.type === ValueTypeEnum.下拉) {
      const isMultiple = item.fieldProps?.mode === 'multiple';

      const options = item.fieldProps?.options || [];

      const target = options.find((item: any) => item.label === outerName);

      if (target) {
        if (isMultiple) {
          data[id] = [target.value];
        } else {
          data[id] = target.value;
        }
      }

      return;
    }

    data[id] = `${outerName}`;
  });

  return data;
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

export const getTableRules = () => {
  return {
    tableRulesColumns: [
      {
        key: 'type',
        title: '平台铺货资料',
        dataIndex: 'type',
        width: 120,
      },
      {
        key: 'rule',
        dataIndex: 'rule',
        title: '系统处理规则',
        width: '80%',
      },
    ],
    tableRulesDataSource: [
      {
        id: 1,
        type: '一个规格',
        rule: (
          <>
            该情况平台支持发布多规格商品:
            <br />
            1、由于平台铺货资料只有1个规格，系统不会默认勾选销售属性，默认为发布单品模式
            <br />
            2、当勾选1个销售属性后，支持添加其他商品规格一起铺货到平台
            <br />
            3、当勾选多个销售属性后，需要先维护好平台每个销售属性下的规格值，再选择书链通商品规格和平台资料规格进行对应
          </>
        ),
      },
      {
        id: 2,
        type: '多个规格',
        rule: (
          <>
            该情况平台支持发布多规格商品:
            <br />
            1、系统会默认将勾选支持上传图片的销售属性，并且将平台铺货资料中的所有规格添加到铺货资料中
            <br />
            2、当勾选多个销售属性后，需要先维护好平台每个销售属性下的规格值，再选择书链通商品规格和平台资料规格进行对应
          </>
        ),
      },
    ],
  };
};

export const formatSalesConfig = (schemaData: JDCategoryAttribute[]) => {
  const salesConfig = schemaData
    .filter((attr) => attr.attributeType === JDCategoryAttributeType.SALES)
    .map((item) => ({
      id: item.id,
      name: item.name,
      isImg: item.features.some((el) => el.key === 'dim' && el.fvalue === '1'),
    }))
    .toSorted((a) => (a.isImg ? -1 : 1));

  return salesConfig ?? [];
};

export const getFieldCheckInfo = (
  form: FormInstance,
  categoryForm: FormInstance,
  schemaList?: FormItemConfigDTO[],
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
  errorList[ModuleConfig.销售属性] = [];
  errorList[ModuleConfig.售后物流及其他] = [];

  const fieldsError = form.getFieldsError();

  const titleError = fieldsError.find((error) =>
    isEqual(error.name, ['title']),
  )?.errors;

  const itemNumError = fieldsError.find((error) =>
    isEqual(error.name, ['itemNum']),
  )?.errors;

  if (titleError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '商品标题',
      error: titleError,
    });
  }

  if (itemNumError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '货号',
      error: itemNumError,
    });
  }

  const propertyErrorList = fieldsError.filter(
    (error) => error.name[0] === 'catProp' && error.errors.length,
  );

  propertyErrorList.forEach((error) => {
    const targetName = error.name.at(-1);

    if (targetName) {
      const target = schemaList?.find(
        (item) => item.formItemProps?.name.at(-1) === targetName,
      );

      if (target) {
        errorList[ModuleConfig.类目属性].push({
          name: (target.formItemProps?.label as string) || '',
          error: error.errors,
        });
      }
    }
  });

  const imageListError = fieldsError.find((error) =>
    isEqual(error.name, ['imageList']),
  );

  const descriptionListError = fieldsError.find((error) =>
    isEqual(error.name, ['descriptionList']),
  );

  if (imageListError?.errors?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: 'SPU主图',
      error: getImageCheckInfo(imageListError, form),
    });
  }

  if (descriptionListError?.errors?.length) {
    errorList[ModuleConfig.图文信息].push({
      name: '商品详情',
      error: getImageCheckInfo(descriptionListError, form),
    });
  }

  const specListErrorList = fieldsError.filter(
    (error) => error.name[0] === 'specList' && error.errors.length,
  );

  const specNameError = fieldsError.find((error) =>
    isEqual(error.name, ['specName']),
  )?.errors;

  if (specNameError?.length) {
    errorList[ModuleConfig.销售属性].push({
      name: '规格名',
      error: specNameError,
    });
  }

  if (specListErrorList.length) {
    const imageError = specListErrorList.filter((error) =>
      error.errors.some((item) => item === FROM_ITEM_ERROR_PLACEHOLDER),
    );

    const otherError = specListErrorList.filter(
      (error) =>
        !error.errors.some((item) => item === FROM_ITEM_ERROR_PLACEHOLDER),
    );

    errorList[ModuleConfig.销售属性].push({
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
    errorList[ModuleConfig.销售属性].push({
      name: '库存',
      error: quantityError,
    });
  }

  if (priceError?.length) {
    errorList[ModuleConfig.销售属性].push({
      name: '京东价',
      error: priceError,
    });
  }

  const freeReturnError = fieldsError.find((error) =>
    isEqual(error.name, ['features', 'IS_7_TO_RETURN']),
  )?.errors;

  if (freeReturnError?.length) {
    errorList[ModuleConfig.售后物流及其他].push({
      name: '无理由退货',
      error: freeReturnError,
    });
  }

  return errorList;
};
