import { tmallFieldsMap } from '../constants';
import {
  FROM_ITEM_ERROR_PLACEHOLDER,
  interceptExceedFormatter,
  type FormInstance,
} from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import type {
  PlatformRolloutShopInfoData,
  TaobaoSchemaDTO,
  TMProductByNameDTO,
} from '@slt/services';
import {
  DataImageNumberType,
  echoUploadImg,
  isNilOrEmptyString,
} from '@slt/utils';
import { isEmpty, isEqual, isNil, random, round } from 'lodash-es';
import { v4 as uuidv4 } from 'uuid';
import { formatDesc, getDefaultValueBySku, getImageCheckInfo } from '../utils';
import type { TmallDarwinSkuFormValues } from './type';

/**
 * 特殊处理二级类目(详情传参)：工具书/百科全书(categoryId: "3332"）、其它(categoryId: "50132001"）
 */
export const specialProcessDescriptionParamsCategoryIds = ['3332', '50132001'];

/**
 * 品牌id
 */
export const brandId = 'prop_20000';

/**
 * 无品牌value和无品牌/无注册商标value
 */
export const noBrandValues = ['3246379', '30025069481'];

/**
 * 查找品牌options中是否存在无品牌并返回无品牌value
 */
export const findBrandValueInCatPropConfig = (
  catPropConfig: CommonRecord[],
) => {
  const brandIdMap = catPropConfig.find((item) => item.id === brandId);

  if (!brandIdMap?.options) {
    return {};
  }

  for (const value of noBrandValues) {
    const option = brandIdMap.options.find((opt) => opt.value === value);
    if (option) {
      return { [brandId]: value };
    }
  }
  return { [brandId]: undefined };
};

/**
 * 判断 targetId 是否为图片
 */
export const isImageSchemaById = (
  propImageSchema: TaobaoSchemaDTO | undefined,
  targetId: string,
) => {
  return propImageSchema?.id.replace('extend_', '') === targetId;
};

export const formatInitialBaseInfo = (
  platformInfo: CommonRecord | undefined,
  data: PlatformRolloutShopInfoData | undefined,
) => {
  const { distributionSpuName, distributionMaterials, distributionSku } =
    platformInfo ?? {};

  const title = data?.titleCutOff
    ? interceptExceedFormatter(distributionSpuName, 120)
    : distributionSpuName;
  const mainImage = distributionMaterials
    ?.filter((item: any) => item.materialType === DataImageNumberType.MainImage)
    ?.map((item: any) => echoUploadImg(item.url));
  const detailImage = distributionMaterials
    ?.filter(
      (item: any) => item.materialType === DataImageNumberType.DetailImage,
    )
    ?.map((item: any) => echoUploadImg(item.url));

  const { prov, city } = data?.locationConf ?? {};

  const locationInfo: any[] = [];

  if (prov?.addressId && city?.addressId) {
    locationInfo.push({
      value: prov.addressId,
      label: prov.addressName,
    });

    locationInfo.push({
      value: city.addressId,
      label: city.addressName,
    });
  }

  const defaultWeight = distributionSku?.[0].weight;

  return {
    title: title,
    imageList: mainImage,
    descriptionList: detailImage,
    // outer_id: distributionSpuCode,
    locationInfo,
    item_size_weight: {
      item_weight: isNil(defaultWeight)
        ? undefined
        : round(Number(defaultWeight), 3),
    },
  };
};

/**
 * 构建销售属性和SKU信息的公共方法
 */
export const buildSalePropAndSkuInfo = (
  newSaleProp: any[],
  distributionSku: any[],
  data: PlatformRolloutShopInfoData | undefined,
  skuNameCutOff: boolean = false,
) => {
  const salePropId = newSaleProp[0].id;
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
        [salePropId]: uuid,
      },
      skuName: item.distributionSkuName,
      skuId: item.id,
      skuQuantity: stock,
      skuPrice: price,
    });
  });

  const priceList = skuList
    .map((item) => item.skuPrice)
    .filter((item) => item !== undefined);

  const minPrice = priceList?.length ? Math.min(...priceList) : undefined;

  return {
    salePropId,
    salePropList,
    skuList,
    minPrice,
  };
};

export const formatInitialSkuInfo = (
  platformInfo: CommonRecord | undefined,
  schemaList: TaobaoSchemaDTO[],
  data: PlatformRolloutShopInfoData | undefined,
  propImageConfig: any,
  setSaleAttributeScenario: any,
  skuNameCutOff: boolean = false,
) => {
  setSaleAttributeScenario(null);
  const { distributionSku } = platformInfo ?? {};

  const { salePropConfig } = getConfigBySchema(schemaList);
  /**
   * 实际上的销售属性
   */
  const newSaleProp = salePropConfig?.filter((item) =>
    item.id.startsWith('prop_'),
  );

  //无销售规格
  if (!newSaleProp?.length) {
    const skuList: any[] = [];
    if (distributionSku?.length === 1) {
      distributionSku.forEach((item: any) => {
        const { stock, price } = getDefaultValueBySku(item, data);

        skuList.push({
          skuName: item.distributionSkuName,

          skuId: item.id,
          skuQuantity: stock,
          skuPrice: price,
        });
      });
      return {
        sku: skuList,
        outer_id: distributionSku[0]?.distributionSkuCode,
      };
    } else {
      return {
        sku: [{}],
      };
    }
  }

  //多个销售规格
  if (newSaleProp?.length >= 1) {
    if (distributionSku?.length > 1) {
      let saleAttribute = [];
      //平台返回了类目仅返回了1个销售属性时,如果平台资料有多个规格，则默认勾选返回的销售属性
      if (newSaleProp.length === 1) {
        saleAttribute = [newSaleProp[0]?.id];
      } else {
        //平台返回了类目仅返回了多个销售属性时,如果平台资料有多个规格，则默认勾选支持上传图片的销售属性，此时并带入平台铺货资料所有规格
        saleAttribute = newSaleProp
          .filter((item) => isImageSchemaById(propImageConfig, item.id))
          .map((item) => item.id);

        if (!saleAttribute.length) {
          // 当都不支持上传图片时，则找到能够自定输入的销售属性,取第一项
          saleAttribute = newSaleProp
            .filter((item) =>
              isSupportCustomizableSaleProp(item.id, schemaList),
            )
            .map((item) => item.id)
            .slice(0, 1);
        }
      }

      let filteredSaleProp = newSaleProp;
      let targetAttributeId = newSaleProp[0]?.id;

      // 如果是多属性且有图片属性
      if (newSaleProp.length > 1 && saleAttribute?.length === 1) {
        targetAttributeId = saleAttribute[0];
        filteredSaleProp = newSaleProp?.filter(
          (val) => val.id === targetAttributeId,
        );

        setSaleAttributeScenario('scenario2');
      }

      const { salePropList, skuList, minPrice } = buildSalePropAndSkuInfo(
        filteredSaleProp,
        distributionSku,
        data,
        skuNameCutOff,
      );

      const salePropValue = {
        [targetAttributeId]: salePropList,
      };
      return {
        saleProp: salePropValue,

        ...(!isEmpty(saleAttribute) ? { saleAttribute } : {}),
        sku: skuList,
        price: minPrice,
      };
    }

    const { salePropId, salePropList, skuList, minPrice } =
      buildSalePropAndSkuInfo(
        newSaleProp,
        distributionSku,
        data,
        skuNameCutOff,
      );

    return {
      saleProp: {
        [salePropId]: salePropList,
      },
      sku: skuList,
      outer_id: distributionSku[0]?.distributionSkuCode,
      price: minPrice,
      //平台返回了类目仅返回了1个销售属性时,并且平台铺货资料只有一个规格，则默认勾选返回的销售属性
      ...(newSaleProp.length === 1
        ? { saleAttribute: [newSaleProp[0]?.id] }
        : {}),
    };
  }

  return undefined;
};

export const formatProduct = (data: {
  decryptAttributeData: TaobaoSchemaDTO[];
  dataSchemaValueMap: Record<string, any>;
}) => {
  const { decryptAttributeData, dataSchemaValueMap } = data;

  if (!decryptAttributeData || !decryptAttributeData) {
    return undefined;
  }

  const productId = dataSchemaValueMap['product_id'];
  const productImages = Object.values(
    dataSchemaValueMap['product_images'] ?? {},
  );

  const info = decryptAttributeData
    .filter((item) => item.id.startsWith('prop_'))
    .map((item) => {
      const value = dataSchemaValueMap[item.id];

      const optionValue = item.options?.find(
        (option) => option.value === value,
      )?.displayName;

      return {
        label: item.name,
        value: optionValue ?? value,
      };
    });

  return {
    id: productId,
    images: productImages,
    info,
    categoryList: dataSchemaValueMap?.category_link,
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
  schemaList: TaobaoSchemaDTO[],
  categoryList: CommonRecord[],
  isDarwinSku: boolean,
  productList?: TMProductByNameDTO[],
) => {
  const {
    auction_point,
    description,
    has_invoice,
    has_warranty,
    item_images,
    item_size_weight,
    location,
    outer_id,
    price,
    quantity,
    sell_promise,
    sku,
    darwin_sku,
    title,
    ...restValue
  } = data;

  const invoice: string[] = [];

  if (has_invoice === 'true') {
    invoice.push('has_invoice');
  }

  const afterSaleService: string[] = [];

  if (has_warranty === 'true') {
    afterSaleService.push('has_warranty');
  }

  if (sell_promise === 'true') {
    afterSaleService.push('sell_promise');
  }

  const imageList = Object.entries(item_images as CommonRecord)
    .map(([key, value]) => ({
      sort: Number(key.replace('item_image_', '')),
      url: echoUploadImg(value),
    }))
    .toSorted((a, b) => a.sort - b.sort)
    .map((item) => item.url);

  const catProp: Record<string, any> = {};
  Object.entries(restValue).forEach(([key, value]) => {
    if (key.startsWith('prop_') && !key.startsWith('prop_extend_')) {
      // 类目属性

      catProp[key] = value;
    }
  });

  const imageProps = Object.entries(restValue).find(([key]) =>
    key.startsWith('prop_extend_'),
  )?.[1];

  let propImageConfig: TaobaoSchemaDTO | undefined;
  let salePropConfig: TaobaoSchemaDTO[] | undefined;

  if (isDarwinSku) {
    const data = getDarwinSkuConfigBySchema(schemaList);
    salePropConfig = data.salePropConfig;
  } else {
    const data = getConfigBySchema(schemaList);
    propImageConfig = data.propImageConfig;
    salePropConfig = data.salePropConfig;
  }

  const onlySalePropConfig = salePropConfig?.filter(
    (item) => !item.id.startsWith('in_prop_'),
  );

  const saleProp: Record<string, any[]> =
    onlySalePropConfig?.reduce(
      (acc: Record<string, any[]>, item: TaobaoSchemaDTO) => {
        acc[item.id] = [];
        return acc;
      },
      {} as Record<string, any[]>,
    ) ?? {};

  const productSpec: TmallDarwinSkuFormValues['productSpec'] = [];

  const finalSku = (isDarwinSku ? darwin_sku : sku) ?? [];

  finalSku.forEach((item: CommonRecord) => {
    const {
      skuName,
      sku_id,
      sku_quality,
      sku_price,
      sku_quantity,
      sku_barcode,
      skuPicture,
      sku_type,
      skuCombineContent,
      attributes,
      cspuId,
      prop_image,
      ...restSku
    } = item;

    if (isDarwinSku) {
      const isCombo = sku_type === 'combine_cspu';

      if (isCombo) {
        // 组合规格
        const groupData = productSpec
          .filter((item) => item.isGroup)
          .map((item) =>
            item.skuCombineContent.map((item) => ({
              value: item.cspu.value,
              size: item.size,
            })),
          );

        const formatData = (skuCombineContent as string[]).map((value) => ({
          value,
          size: attributes[value]?.size ?? 1,
        }));
        const isExist = groupData.some((item) => isEqual(item, formatData));

        if (!isExist) {
          productSpec.push({
            uid: uuidv4(),
            isGroup: true,
            name: generateCombinationName(
              (skuCombineContent as string[]).map((item) => ({
                name: attributes[item]?.displayName,
                size: attributes[item]?.size ?? 1,
              })),
            ),
            img: prop_image ? [echoUploadImg(prop_image)] : [],
            skuCombineContent: (skuCombineContent as string[]).map((item) => ({
              uid: uuidv4(),
              cspu: {
                value: item,
                label: attributes[item]?.displayName,
              },
              size: attributes[item]?.size ?? 1,
            })),
          });
        }
      } else {
        // 标准规格
        const isExist = productSpec.some(
          (item) => !item.isGroup && cspuId === item.cspuId,
        );

        if (!isExist) {
          const targetProduct = productList?.find(
            (item) => item.dataSchemaValueMap.cspuId === cspuId,
          );

          productSpec.push({
            uid: cspuId,
            isGroup: false,
            name: targetProduct?.dataSchemaValueMap.title!,
            img: prop_image ? [echoUploadImg(prop_image)] : [],
            cspuId,
            cspuImg: targetProduct?.dataSchemaValueMap.image,
          });
        }
      }
    }

    onlySalePropConfig?.forEach((item) => {
      const id = uuidv4();
      const randomValue = getRandomValue();
      const value = restSku[item.id];
      const isCustomValue = value === '-1';
      const customLabel = restSku[`in_${item.id}`];
      const label = item.options?.find(
        (option) => option.value === value,
      )?.displayName;

      const currentSaleProp = saleProp[item.id];

      const targetImageProp = imageProps?.find((prop: any) => {
        if (isCustomValue) {
          if (propImageConfig?.fieldList?.[1].id) {
            return prop[propImageConfig.fieldList[1].id] === customLabel;
          }

          return false;
        } else {
          return prop[item.id] === value;
        }
      });

      const isExist = currentSaleProp.some((val) => {
        if (isCustomValue) {
          return val.label === customLabel;
        }

        return val.value === value;
      });

      if (!isExist) {
        saleProp[item.id].push({
          id,
          value: isCustomValue ? randomValue : value,
          label: isCustomValue ? customLabel : label,
          img: targetImageProp?.prop_image
            ? [echoUploadImg(targetImageProp.prop_image)]
            : [],
        });
      }
    });
  });

  const skuList = finalSku.map((item: CommonRecord) => {
    const {
      skuName,
      sku_id,
      sku_quality,
      sku_price,
      sku_quantity,
      sku_barcode,
      skuPicture,
      sku_type,
      skuCombineContent,
      attributes,
      cspuId,
      prop_image,
      ...restSku
    } = item;

    const props: CommonRecord = {};

    Object.entries(restSku).forEach(([key, value]) => {
      const isSaleProp = key.startsWith('prop_');

      if (isSaleProp) {
        const isCustomValue = value === '-1';
        const customLabel = restSku[`in_${key}`];

        const targetSaleProp = saleProp[key].find((item) => {
          if (isCustomValue) {
            return customLabel === item.label;
          }

          return item.value === value;
        });

        props[key] = targetSaleProp.id;
      }
    });

    if (isDarwinSku) {
      const targetProductSpec = productSpec.find((item) => {
        if (item.isGroup) {
          // 组合规格
          const formatData = (skuCombineContent as string[]).map((item) => ({
            value: item,
            size: attributes[item]?.size ?? 1,
          }));

          const isExist = productSpec.some(
            (item) =>
              item.isGroup &&
              isEqual(
                item.skuCombineContent.map((item) => ({
                  value: item.cspu.value,
                  size: item.size,
                })),
                formatData,
              ),
          );

          return isExist;
        } else {
          // 标准规格直接通过 cspuId 匹配
          return item.cspuId === cspuId;
        }
      });

      props.productSpec = targetProductSpec?.uid;

      return {
        props,
        skuId: sku_id,
        skuName,
        skuPrice: sku_price,
        skuQuantity: sku_quantity,
        skuPicture: skuPicture?.skuPicture_0
          ? [echoUploadImg(skuPicture.skuPicture_0)]
          : [],
      };
    }

    return {
      props,
      skuId: sku_id,
      skuName,
      skuQuality: sku_quality,
      skuPrice: sku_price,
      skuQuantity: sku_quantity,
      skuBarcode: sku_barcode,
      skuPicture: skuPicture?.skuPicture_0
        ? [echoUploadImg(skuPicture.skuPicture_0)]
        : [],
    };
  });

  const salePropResult = {};
  Object.keys(saleProp).forEach((propKey) => {
    // 过滤当前属性数组中 label 和 value 的值都存在的项
    const filteredItems = saleProp[propKey].filter(
      (item) => !isNil(item.label) && !isNil(item.value),
    );

    if (filteredItems.length > 0) {
      salePropResult[propKey] = filteredItems;
    }
  });

  /**
   * 区分无销售属性和工具书/百科全书
   */
  const descriptionList = formatDesc(
    getDescriptionValue(schemaList, description),
  ).map((item) => echoUploadImg(item));

  return {
    title,
    auction_point,
    item_size_weight,
    outer_id,
    price,
    quantity,
    invoice,
    afterSaleService,
    imageList,
    descriptionList,
    catProp,
    saleProp: salePropResult,
    sku: skuList,
    productSpec,
  };
};

export const getOuterCategoryAttributes = (
  goodsInfo: CommonRecord,
  catProp: TaobaoSchemaDTO[],
) => {
  const data: CommonRecord = {};

  catProp.forEach((item) => {
    const target = tmallFieldsMap.find(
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

    if (item.type === 'SINGLECHECK') {
      const platformOptions = item.options ?? [];

      const targetValue = platformOptions.find(
        (item) => item.displayName === outerName,
      )?.value;

      if (targetValue) {
        data[item.id] = targetValue;
      }

      return;
    }

    data[item.id] = outerName;
  });

  return data;
};

export const formatInvoiceConfig = (invoiceSchema?: TaobaoSchemaDTO) => {
  if (!invoiceSchema) {
    return undefined;
  }

  const readOnly =
    invoiceSchema?.rules.find((rule) => rule.name === 'readOnlyRule')?.value ===
    'true';

  const defaultValue = invoiceSchema?.value?.value === 'true';

  return {
    readOnly,
    defaultValue,
  };
};

export const formatAuctionPointConfig = (
  auctionPointSchema?: TaobaoSchemaDTO,
) => {
  if (!auctionPointSchema) {
    return undefined;
  }

  const minValue = auctionPointSchema?.rules.find(
    (rule) => rule.name === 'minValueRule',
  )?.value;

  const maxValue = auctionPointSchema?.rules.find(
    (rule) => rule.name === 'maxValueRule',
  )?.value;

  return {
    minValue: minValue ? Number(minValue) : 0,
    maxValue: maxValue ? Number(maxValue) : 0,
  };
};

export const isDarwinSkuBySchema = (schemaList?: TaobaoSchemaDTO[]) => {
  if (!schemaList) {
    return false;
  }

  return schemaList.some((item) => item.id === 'darwin_sku');
};

export const getConfigBySchema = (schemaList?: TaobaoSchemaDTO[]) => {
  if (!schemaList) {
    return {
      invoiceConfig: undefined,
      auctionPointConfig: undefined,
      propImageConfig: undefined,
      catPropConfig: [],
      salePropConfig: [],
      skuConfig: [],
    };
  }

  const invoiceConfig = formatInvoiceConfig(
    schemaList.find((item) => item.id === 'has_invoice'),
  );

  const auctionPointConfig = formatAuctionPointConfig(
    schemaList.find((item) => item.id === 'auction_point'),
  );

  /**
   * 销售属性
   */
  const salePropConfig = schemaList
    .find((item) => item.id === 'sku')
    ?.fieldList?.filter(
      (item) =>
        (item.id.startsWith('prop_') && item.id !== 'prop_image') ||
        item.id.startsWith('in_prop_'),
    );

  /**
   * 过滤掉销售属性
   * 销售属性：prop_xxx以及in_prop_xxx
   * 图片属性：prop_image
   */
  const skuConfig = schemaList
    .find((item) => item.id === 'sku')
    ?.fieldList?.filter(
      (item) => !item.id.startsWith('prop_') && !item.id.startsWith('in_prop_'),
    );

  /**
   * 商品属性
   */
  const catPropConfig = schemaList
    .filter((item) => item.id.startsWith('prop_'))
    .filter((item) => !item.id.startsWith('prop_extend_'))
    ?.filter(
      (item) => !salePropConfig?.some((saleProp) => saleProp.id === item.id),
    );

  const propImageConfig = schemaList.find((item) =>
    item.id.startsWith('prop_extend_'),
  );

  return {
    invoiceConfig,
    auctionPointConfig,
    catPropConfig,
    salePropConfig,
    skuConfig,
    propImageConfig,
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
  商品类目 = 'tmall-category',
  基础信息 = 'tmall-basic',
  商品属性 = 'tmall-property',
  销售信息 = 'tmall-sales',
  物流及售后服务 = 'tmall-logistics',
  图文描述 = 'tmall-description',
}

export const moduleConfig = Object.entries(ModuleConfig).map(
  ([key, value]) => ({
    moduleId: value,
    moduleName: key,
  }),
);

export enum TmallProductInfo {
  ISBN = '1636953',
  书名 = '2043183',
  是否是套餐 = '122216545',
  定价 = '46398806',
}

export const getValueByProductInfo = (
  productInfo: TMProductByNameDTO,
  id: string,
) => {
  const { fieldList } = productInfo.dataSchemaValueMap;

  const target = fieldList.find((item) => item.id === id);

  if (!target) {
    return undefined;
  }

  return target.value.value;
};

export const getFieldCheckInfo = (
  form: FormInstance,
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
  errorList[ModuleConfig.基础信息] = [];
  errorList[ModuleConfig.商品属性] = [];
  errorList[ModuleConfig.销售信息] = [];
  errorList[ModuleConfig.物流及售后服务] = [];
  errorList[ModuleConfig.图文描述] = [];

  const fieldsError = form.getFieldsError();

  const categoryError = fieldsError.find((error) =>
    isEqual(error.name, ['categoryList']),
  )?.errors;

  if (categoryError?.length) {
    errorList[ModuleConfig.商品类目].push({
      name: '商品分类',
      error: categoryError,
    });
  }

  const titleError = fieldsError.find((error) =>
    isEqual(error.name, ['title']),
  )?.errors;

  if (titleError?.length) {
    errorList[ModuleConfig.基础信息].push({
      name: '商品标题',
      error: titleError,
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
        errorList[ModuleConfig.商品属性].push({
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

  const productSpecErrorList = fieldsError.filter(
    (error) => error.name[0] === 'productSpec' && error.errors.length,
  );

  if (salePropErrorList.length) {
    const imageError = productSpecErrorList.filter((error) =>
      error.errors.some((item) => item === FROM_ITEM_ERROR_PLACEHOLDER),
    );

    const otherError = productSpecErrorList.filter(
      (error) =>
        !error.errors.some((item) => item === FROM_ITEM_ERROR_PLACEHOLDER),
    );

    errorList[ModuleConfig.销售信息].push({
      name: '规格信息',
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
    .filter((error) => error.name.at(-1) === 'skuQuantity')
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

  const skuPictureError = skuErrorList.filter(
    (error) => error.name.at(-1) === 'skuPicture',
  );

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

  const skuPictureErrorList = skuPictureError
    .map((error) => getImageCheckInfo(error, form, '\u200B'))
    .flat()
    .filter((error) => !!error);

  if (skuPictureErrorList?.length) {
    errorList[ModuleConfig.销售信息].push({
      name: 'SKU搜索主图',
      error: skuPictureErrorList,
    });
  }

  const priceError = fieldsError.find((error) =>
    isEqual(error.name, ['price']),
  )?.errors;

  const quantityError = fieldsError.find((error) =>
    isEqual(error.name, ['quantity']),
  )?.errors;

  const outerIdError = fieldsError.find((error) =>
    isEqual(error.name, ['outer_id']),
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

  const locationInfoError = fieldsError.find((error) =>
    isEqual(error.name, ['locationInfo']),
  )?.errors;

  const itemWeightError = fieldsError.find((error) =>
    isEqual(error.name, ['item_size_weight', 'item_weight']),
  )?.errors;

  const itemSizeError = fieldsError.find((error) =>
    isEqual(error.name, ['item_size_weight', 'item_size']),
  )?.errors;

  const invoiceError = fieldsError.find((error) =>
    isEqual(error.name, ['invoice']),
  )?.errors;

  const afterSaleServiceError = fieldsError.find((error) =>
    isEqual(error.name, ['afterSaleService']),
  )?.errors;

  const auctionPointError = fieldsError.find((error) =>
    isEqual(error.name, ['auction_point']),
  )?.errors;

  if (locationInfoError?.length) {
    errorList[ModuleConfig.物流及售后服务].push({
      name: '发货地',
      error: locationInfoError,
    });
  }

  if (itemWeightError?.length) {
    errorList[ModuleConfig.物流及售后服务].push({
      name: '物流重量(kg)',
      error: itemWeightError,
    });
  }

  if (itemSizeError?.length) {
    errorList[ModuleConfig.物流及售后服务].push({
      name: '物流体积(m³)',
      error: itemSizeError,
    });
  }

  if (invoiceError?.length) {
    errorList[ModuleConfig.物流及售后服务].push({
      name: '发票',
      error: invoiceError,
    });
  }

  if (afterSaleServiceError?.length) {
    errorList[ModuleConfig.物流及售后服务].push({
      name: '售后服务',
      error: afterSaleServiceError,
    });
  }

  if (auctionPointError?.length) {
    errorList[ModuleConfig.物流及售后服务].push({
      name: '返点比例',
      error: auctionPointError,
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
      name: '宝贝详情',
      error: getImageCheckInfo(descriptionListError, form),
    });
  }

  return errorList;
};

export const generateCombinationName = (
  list: { name?: string; size: number }[],
) => {
  const formatList = list.filter((item) => item.name);

  const count = formatList.reduce((pre, cur) => pre + cur.size, 0);

  const result = formatList.map(
    (item) => `${item.name}${item.size > 1 ? `*${item.size}` : ''}`,
  );

  // 限制长度 100 字
  return `【共${count}册】${result.join('+')}`.slice(0, 100);
};

export const checkExistSameGroup = (
  list: Extract<
    TmallDarwinSkuFormValues['productSpec'][number],
    { isGroup: true }
  >[],
) => {
  const map = new Map<string, number>();

  for (let i = 0; i < list.length; i++) {
    const key = list[i].skuCombineContent
      .map((item) => `${item.cspu.value}-${item.size}`)
      .toSorted()
      .toString();

    if (map.has(key)) {
      return [map.get(key)!, i];
    }

    map.set(key, i);
  }

  return [-1, -1];
};

export const formatInitialDarwinSkuInfo = (
  productList: TMProductByNameDTO[],
) => {
  const productSpec: TmallDarwinSkuFormValues['productSpec'] = productList.map(
    (item) => {
      return {
        isGroup: false,
        uid: item.dataSchemaValueMap.cspuId,
        name: item.dataSchemaValueMap.title,
        cspuId: item.dataSchemaValueMap.cspuId,
        cspuImg: item.dataSchemaValueMap.image,
      };
    },
  );

  return {
    productSpec,
  };
};

export const getDarwinSkuConfigBySchema = (schemaList: TaobaoSchemaDTO[]) => {
  /**
   * 销售属性
   */
  const salePropConfig = schemaList
    .find((item) => item.id === 'darwin_sku')
    ?.fieldList?.filter((item) => {
      const disableRule = item.rules.find(
        (rule) => rule.name === 'disableRule',
      );

      if (disableRule?.dependGroup.dependExpressList) {
        const dependExpressList = disableRule.dependGroup.dependExpressList;

        /**
         * 如果需要依赖 sku_type 来进行设置，不能算作销售属性
         * 目前遇到的场景：
         * - sku_type 为小样时，会返回配置
         * - sku_type 为组合时，会返回配置
         * 这些情况都不算销售属性，只是某个场景下的属性
         */
        const isDependence = dependExpressList.some((item) => {
          return item.fieldId === 'sku_type';
        });

        if (isDependence) {
          return false;
        }
      }

      return (
        (item.id.startsWith('prop_') && item.id !== 'prop_image') ||
        item.id.startsWith('in_prop_')
      );
    });

  /**
   * 过滤掉销售属性
   * 销售属性：prop_xxx以及in_prop_xxx
   * 图片属性：prop_image
   */
  const skuConfig = schemaList
    .find((item) => item.id === 'darwin_sku')
    ?.fieldList?.filter(
      (item) => !item.id.startsWith('prop_') && !item.id.startsWith('in_prop_'),
    );

  return {
    salePropConfig,
    skuConfig,
  };
};

export const setDescriptionValue = (
  schemaList: TaobaoSchemaDTO[],
  value?: string,
) => {
  const descriptionConfig = schemaList.find(
    (item) => item.id === 'description',
  );

  if (
    descriptionConfig?.fieldList?.some(
      (item) => item.id === 'desc_module_60_cat_mod',
    )
  ) {
    return {
      desc_module_60_cat_mod: {
        desc_module_60_cat_mod_content: value,
      },
    };
  }

  return value;
};

export const getDescriptionValue = (
  schemaList: TaobaoSchemaDTO[],
  description: any,
) => {
  const descriptionConfig = schemaList.find(
    (item) => item.id === 'description',
  );

  if (
    descriptionConfig?.fieldList?.some(
      (item) => item.id === 'desc_module_60_cat_mod',
    )
  ) {
    return description?.desc_module_60_cat_mod
      ?.desc_module_60_cat_mod_content as string | undefined;
  }

  return description as string | undefined;
};

/**
 * 判断一个销售属性是否支持自定义
 * 适用于天猫非托管类
 * 用于在单选时，是否能够自动带入当前铺货资料的sku，如果只自定义则可带入
 */
export const isSupportCustomizableSaleProp = (
  id: string,
  schemaList: TaobaoSchemaDTO[],
) => {
  const targetConfig = schemaList
    .find((item) => item.id === 'sku')
    ?.fieldList?.find((item) => item.id === id);

  const targetChildConfig = schemaList
    .find((item) => item.id === 'sku')
    ?.fieldList?.find((item) => item.id === `in_${id}`);

  if (targetConfig) {
    if (targetConfig.type === 'INPUT') {
      return true;
    }

    return (
      targetConfig?.options?.some((item) => item.value === '-1') &&
      !!targetChildConfig
    );
  }
  return false;
};
