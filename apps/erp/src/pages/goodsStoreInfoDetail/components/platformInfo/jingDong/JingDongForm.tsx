import {
  Button,
  Condition,
  ConfigForm,
  Flex,
  Form,
  imageValidatorRules,
  interceptByCharacterCount,
  interceptExceedFormatter,
  LocalSearchSelect,
  MAX_AUTO_CORRECT_IMAGE_SIZE,
  msgError,
  msgSuccess,
  Spin,
  Typography,
  VerticalSplitPane,
  type FormItemConfigDTO,
  type UploadFile,
} from '@slt/base-ui';
import { useQuery, useMutation } from '@slt/net-query';
import {
  platformCategoryAttributes,
  platformRolloutShopInfo,
  getJDSpecialAttrsVal,
  type JDCategoryAttrResponse,
  platformRolloutGoodsDataSave,
  basicJdRollJoutInvokeSellerOperateBrand,
  basicQueryShopList,
  type QueryShopListDTO,
  type BasicPlatformRolloutOperateBrandDTO,
  type RolloutSku,
} from '@slt/services';
import {
  DataImageNumberType,
  echoUploadImg,
  isNilOrEmptyString,
  PlatformTypeEnum,
} from '@slt/utils';
import { useGoodsStoreInfoContext } from '../../../context';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PlatformInfoContextProvider } from '../../platformInfoContext';
import { useActions } from '@/store/system';
import { FieldCheckInfo } from '../FieldCheckInfo';
import {
  formatSalesConfig,
  getFieldCheckInfo,
  getOuterCategoryAttributes,
  moduleConfig,
  ModuleConfig,
} from './utils';
import { CategoryAttributes } from './CategoryAttributes';
import { PriceAndStock } from './PriceAndStock';
import { PlatformGoodsCategories } from '../PlatformGoodsCategories';
import { PlatformSelectPackages } from '../PlatformSelectPackages';
import { net, type YTResponse } from '@slt/net';
import { useRequest } from 'ahooks';
import useJDcategoryGenLogic, { ValueTypeEnum } from './useJDcategoryGenLogic';
import { UploadStatus } from '@slt/upload-core';
import { formatDesc, formatImageToHtml, getDefaultValueBySku } from '../utils';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { FormGroupWrapWrapper } from '../FormGroupWrapWrapper';
import { useFieldChange } from '../useFieldChange';
import { isNil, round } from 'lodash-es';
import { ShopAuthStatus } from '@/components/biz';
import useRecentlyUsedCategories from '../../useRecentlyUsedCategories';
import RecentlyUsedCategory from '../../RecentlyUsedCategory';
import { usePlatformCategory } from '../usePlatformCategory';
import { useUpdateOnSchemaLoad } from '../useUpdateOnSchemaLoad';
import { v4 as uuidv4 } from 'uuid';
import type { CategoryFormType, FormType } from './type';
import { parseJSON } from '@slt/base-utils';
import { ReferenceCommonPlatformImage } from '../ReferenceCommonPlatformImage';
import { useAutoCorrectImages } from '@/hooks/bizHooks';

const LABEL_WIDTH = 100;

export const JingDongForm = () => {
  const { closeActiveTab, updateFormValueToLatest } = useActions();
  const { saveToLocalStorage, categories, setCategories } =
    useRecentlyUsedCategories({
      platformType: PlatformTypeEnum.京东,
    });
  const [formConfig, setFormConfig] = useState<FormItemConfigDTO[]>([]);
  const { getJDCategoryGenLogic, salesConfig } = useJDcategoryGenLogic();
  /**无理由退货 */
  const [returnOptions, setIs7ToReturnOptions] =
    useState<{ label: string; value: string }[]>();

  const [shopList, setShopList] = useState<QueryShopListDTO[]>([]);

  const { data: shopListData } = useQuery(
    basicQueryShopList({
      page: 1,
      pageSize: 500,
      extStatuses: [ShopAuthStatus.Authorized],
      platformTypes: [PlatformTypeEnum.京东],
    }),
  );

  const { runAsync: runAsyncJdBrand } = useRequest(
    (platformCategoryId: string, platformCategory3Id: string, shopId: string) =>
      net.fetch(
        basicJdRollJoutInvokeSellerOperateBrand({
          platformCategoryId,
          platformCategory3Id,
          shopId,
        }),
      ),
    {
      manual: true,
    },
  );

  /**
   * 获取京东平台 schema
   */
  const { loading: isSchemaListLoading, runAsync: runAsyncSchema } = useRequest(
    (cid: string) =>
      net.fetch(
        platformCategoryAttributes<JDCategoryAttrResponse>({
          platformType: PlatformTypeEnum.京东,
          categoryId: cid,
        }),
      ),
    {
      manual: true,
    },
  );

  const { runAsync: runAsyncJDSpecialAttrsVal } = useRequest(
    (platformCategoryId: string) =>
      net.fetch(
        getJDSpecialAttrsVal({
          platformCategoryId,
        }),
      ),
    {
      manual: true,
    },
  );

  const { mutate: saveJDConfig, isMutating: isSaveLoading } = useMutation(
    platformRolloutGoodsDataSave,
  );
  const [categoryForm] = Form.useForm<CategoryFormType>();

  const categoryList = Form.useWatch('categoryList', categoryForm);

  const [form] = Form.useForm<FormType>();

  const [categoryLeafId, category3Id] = useMemo(() => {
    const categoryLeafId = categoryList?.at(-1)?.value;
    const category3Id = categoryList?.at(2)?.value;

    return [categoryLeafId, category3Id];
  }, [categoryList]);

  const { platformInfo, goodsInfo, platformRolloutRef } =
    useGoodsStoreInfoContext();
  const originalSkuIds = useMemo(() => {
    return platformInfo?.distributionSku?.map((item) => item.id) ?? [];
  }, [platformInfo]);

  const { data, isLoading: isInitialLoading } = useQuery(
    platformRolloutShopInfo({
      platformType: PlatformTypeEnum.京东,
      platformDistributionSpuId: platformInfo!.id,
    }),
    {
      queryOptions: {
        enabled: !!platformInfo?.id,
      },
    },
  );

  // 为每个店铺获取对应的品牌列表
  const fetchBrandOptionsForShops = useCallback(async () => {
    if (categoryLeafId && category3Id && shopListData?.list) {
      try {
        const brandResults: Array<
          | {
              status: 'fulfilled';
              value: YTResponse<BasicPlatformRolloutOperateBrandDTO>;
            }
          | {
              status: 'rejected';
              reason: unknown;
            }
        > = [];
        for (let i = 0; i < shopListData?.list.length; i++) {
          const shop = shopListData.list[i];

          try {
            const resultPromise = await runAsyncJdBrand(
              categoryLeafId,
              category3Id,
              shop.id,
            );

            brandResults.push({
              status: 'fulfilled',
              value: resultPromise,
            });
          } catch (error) {
            brandResults.push({ status: 'rejected', reason: error });
          }
        }

        const shopListWithBrands = shopListData.list.map((shop, index) => {
          const result = brandResults[index];

          if (result.status === 'fulfilled') {
            const brandOptions =
              result.value.data?.data?.content?.map((item) => ({
                value: item.erpBrandId,
                key: item.brandName,
              })) || [];

            return {
              ...shop,
              brandOptions,
            };
          }
          return shop;
        });

        setShopList(shopListWithBrands);
      } catch {
        //
      }
    }
  }, [categoryLeafId, category3Id, shopListData, runAsyncJdBrand]);

  //编辑或新增映射店铺品牌
  useEffect(() => {
    if (shopListData?.list) {
      setShopList(shopListData?.list || []);

      void fetchBrandOptionsForShops();
    }

    if (shopListData?.list && data?.exist && data.data) {
      const { brands } = data.data;
      if (!isNil(brands)) {
        const mergedShopList = shopListData.list.map((shop) => {
          const matchedBrand = brands?.find(
            (brand) => brand.shopId === shop.id,
          );

          if (matchedBrand) {
            return {
              ...shop,
              brandObj: {
                value: matchedBrand.brandId,
                label: matchedBrand.brandName,
              },
            };
          }

          return shop;
        });
        form.setFieldValue('brandList', mergedShopList);
      } else {
        form.setFieldValue('brandList', shopListData?.list);
      }
    } else {
      if (shopListData?.list) {
        form.setFieldValue('brandList', shopListData?.list);
      }
    }
  }, [
    data,
    form,
    shopListData,
    categoryLeafId,
    category3Id,
    runAsyncJdBrand,
    fetchBrandOptionsForShops,
  ]);

  /**
   * 新增时，自动映射商品标题
   */
  useEffect(() => {
    if (data?.exist === false && platformInfo) {
      const {
        distributionSku = [],
        distributionSpuCode,
        distributionSpuName,
        distributionMaterials,
      } = platformInfo;

      const mainImage = distributionMaterials
        ?.filter((item) => item.materialType === DataImageNumberType.MainImage)
        ?.map((item) => echoUploadImg(item.url!));

      const detailImage = distributionMaterials
        ?.filter(
          (item) => item.materialType === DataImageNumberType.DetailImage,
        )
        ?.map((item) => echoUploadImg(item.url!));

      if (distributionSku.length) {
        form.setFieldsValue({
          weight: distributionSku[0]?.weight
            ? Number(distributionSku[0]?.weight)
            : undefined,
        });
      }

      form.setFieldsValue({
        // 商品标题
        title: distributionSpuName,
        // 货号
        itemNum: distributionSpuCode,
        // 主图
        imageList: mainImage,
        descriptionList: detailImage,
      });
    }
  }, [form, data, platformInfo, goodsInfo]);

  /**
   * 编辑时数据回显逻辑
   */
  useEffect(() => {
    if (data?.exist && data.data) {
      if (data?.exist && data.data) {
        const categoryId = data.data.categoryList?.at(-1)?.categoryId || '';
        runAsyncSchema(categoryId)
          .then((res) => {
            const { data: schemaData } = res;
            const formConfig = getJDCategoryGenLogic(schemaData);
            setFormConfig(formConfig);
            /**
             * 获取当前类目的特殊属性
             * @tips 当前使用到的京东特殊属性只有IS_7_TO_RETURN作为我们产品无理由退货
             *
             */
            runAsyncJDSpecialAttrsVal(categoryId)
              .then((res) => {
                const { data: specialAttrOptions } = res;
                if (specialAttrOptions?.features?.IS_7_TO_RETURN) {
                  const options = parseJSON<{ valueJson?: string }>(
                    specialAttrOptions?.features?.IS_7_TO_RETURN,
                    'object',
                  );
                  if (options?.valueJson) {
                    const values = parseJSON<{ value?: string }>(
                      options.valueJson,
                      'object',
                    );
                    setIs7ToReturnOptions(
                      values?.value?.split(',').map((el: string) => {
                        return {
                          label: el,
                          value: el,
                        };
                      }),
                    );
                  }
                }
              })
              .catch((err) => {
                //
              });

            const {
              title,
              itemNum,
              imgUrls,
              categoryList,
              introduction,
              saleAttrs, // 老数据才存在，但是需要此数据来转换成新格式
              saleAttrIdWhichBindImg,
              saleAttrsImgMap,
              skuSaleAttrs,
              rolloutSkuList,
              features,
              multiCateProps,
              weight,
              height,
              length,
              width,
              skuNameCutOff,
            } = data.data;
            categoryForm.setFieldValue(
              'categoryList',
              categoryList?.map((item) => ({
                value: item.categoryId,
                label: item.categoryName,
              })),
            );

            const descriptionList = formatDesc(introduction).map((item) =>
              echoUploadImg(item),
            );

            let finalSaleAttrIdWhichBindImg = saleAttrIdWhichBindImg;
            let finalSaleAttrsImgMap = saleAttrsImgMap ?? {};
            let finalSkuSaleAttrs = skuSaleAttrs ?? {};
            let finalRolloutSkuList = rolloutSkuList;

            if (isNil(skuSaleAttrs)) {
              /**
               * 没有此字段，代表此数据为老数据，需要转换成新数据，便于统一处理
               * 这里将老数据转换为新格式，后续再统一处理，而不是将老数据
               * 就算是无规格，也会有个空对象
               */
              finalSaleAttrsImgMap = rolloutSkuList.reduce(
                (prev, current) => {
                  if (current.name) {
                    prev[current.name] = current.skuImg?.split(',') ?? [];
                  }
                  return prev;
                },
                {} as Record<string, string[]>,
              );

              const attrId = saleAttrs?.[0]?.attrId ?? '';

              finalSaleAttrIdWhichBindImg = attrId;

              finalSkuSaleAttrs = rolloutSkuList.reduce(
                (prev, current, index) => {
                  prev[current.id] = [
                    {
                      attrId,
                      attrValueAlias: current.name ?? '',
                      attrValueSeqNo: index + 1,
                    },
                  ];

                  return prev;
                },
                {} as Record<
                  string,
                  {
                    attrId: string;
                    attrValueAlias: string;
                    attrValueSeqNo: number;
                  }[]
                >,
              );

              finalRolloutSkuList = rolloutSkuList.map((item) => {
                const { skuImg, ...restItem } = item;

                return restItem;
              });
            }

            const specList: Record<
              string,
              { id: string; label: string; img?: UploadFile[] }[]
            > = {};
            const newRolloutSkuList: RolloutSku[] = [];
            const newSelectedSales = new Set<string>();

            finalRolloutSkuList.forEach((item) => {
              const { id, name, price, quantity, extPrice } = item;
              const targetSaleAttrs = finalSkuSaleAttrs[id];

              if (!targetSaleAttrs) {
                // 无规格场景，如果有规格，则一定能找到对应的销售属性数据
                newRolloutSkuList.push({
                  id: uuidv4(),
                  skuId: id,
                  skuName: name,
                  price,
                  quantity,
                  extPrice,
                });

                return;
              }

              // 存在规格场景
              const attrIds: string[] = targetSaleAttrs.map((el) => el.attrId);

              const props: Record<string, string> = {};

              attrIds.forEach((attrId) => {
                newSelectedSales.add(attrId);

                const valueId = uuidv4();

                if (!specList[attrId]) {
                  specList[attrId] = [];
                }

                const targetSaleAttr = targetSaleAttrs.find(
                  (item) => item.attrId === attrId,
                );
                const spec = specList[attrId].find(
                  (spec) => spec.label === targetSaleAttr?.attrValueAlias,
                );

                if (spec) {
                  // 需要跟销售属性中的值保持一致
                  props[attrId] = spec.id;
                } else {
                  props[attrId] = valueId;
                }

                if (!spec && targetSaleAttr) {
                  // 不存在，则新增
                  specList[attrId][targetSaleAttr.attrValueSeqNo - 1] = {
                    id: valueId,
                    label: skuNameCutOff
                      ? interceptByCharacterCount(
                          targetSaleAttr.attrValueAlias,
                          25,
                        )
                      : targetSaleAttr.attrValueAlias,
                    img:
                      finalSaleAttrIdWhichBindImg === attrId
                        ? (finalSaleAttrsImgMap[
                            targetSaleAttr.attrValueAlias
                          ]?.map((item: string) => echoUploadImg(item)) ??
                          undefined)
                        : undefined,
                  };
                }
              });

              newRolloutSkuList.push({
                id: uuidv4(),
                props,
                skuId: id,
                skuName: name,
                price,
                quantity,
                extPrice,
              });
            });

            form.setFieldsValue({
              weight,
              height,
              length,
              width,
              title,
              itemNum,
              imageList: imgUrls?.map((item: string) => echoUploadImg(item)),
              descriptionList,
              selectedSales: Array.from(newSelectedSales),
              specList,
              rolloutSkuList: newRolloutSkuList,
              features: features
                ? Object.fromEntries(features.map((el) => [el.key, el.value]))
                : undefined,
              catProp: multiCateProps
                ? Object.fromEntries(
                    multiCateProps.map((el) => {
                      const currentConfig = formConfig.find(
                        (d) => d.formItemProps?.name[1] === el.attrId,
                      );

                      let value: string | string[] | Dayjs = el.attrValues?.[0];

                      if (currentConfig?.type === ValueTypeEnum.日期) {
                        value = dayjs(value);
                      }

                      if (
                        currentConfig?.type === ValueTypeEnum.下拉 &&
                        currentConfig.fieldProps?.mode === 'multiple'
                      ) {
                        value = el.attrValues;
                      }

                      return [el.attrId, value];
                    }),
                  )
                : undefined,
            });
          })
          .catch((err) => {
            throw new Error(err);
          });
      }
    }
  }, [
    categoryForm,
    data,
    form,
    getJDCategoryGenLogic,
    runAsyncJDSpecialAttrsVal,
    runAsyncSchema,
  ]);

  /**
   * 处理分类变化场景
   */
  const handleCategoryValueChange = async (categoryLeafId: string) => {
    const { data: schemaData } = await runAsyncSchema(categoryLeafId);

    let returnOptions: { label: string; value: string }[] = [];

    /**
     * 获取当前类目的特殊属性
     * @tips 当前使用到的京东特殊属性只有IS_7_TO_RETURN作为我们产品无理由退货
     *
     */
    const { data: specialAttrOptions } =
      await runAsyncJDSpecialAttrsVal(categoryLeafId);
    if (specialAttrOptions?.features?.IS_7_TO_RETURN) {
      const options = parseJSON<{ valueJson?: string }>(
        specialAttrOptions?.features?.IS_7_TO_RETURN,
        'object',
      );

      if (options?.valueJson) {
        const values = parseJSON<{ value?: string }>(
          options.valueJson,
          'object',
        );
        returnOptions =
          values?.value?.split(',').map((el: string) => {
            return {
              label: el,
              value: el,
            };
          }) ?? [];

        setIs7ToReturnOptions(returnOptions);
      }
    }

    const {
      catProp,
      features,
      selectedSales: originalSelectedSales,
      specList: originalSpecList,
      rolloutSkuList: originalRolloutSkuList,
      ...restValues
    } = form.getFieldsValue();

    const { distributionSku = [] } = platformInfo ?? {};

    let newSelectedSales: string[] = [];
    let newFeatures: Record<string, string> | undefined = undefined;

    if (returnOptions.some((item) => item.value === '支持7天无理由退货')) {
      newFeatures = {
        IS_7_TO_RETURN: '支持7天无理由退货',
      };
    }

    if (distributionSku.length > 1) {
      // 如果在平台铺货资料中是多规格，则默认勾选支持上传图片的销售属性
      const tempSalesConfig = formatSalesConfig(schemaData ?? []);
      const keepImgUploadId = tempSalesConfig.find((item) => item.isImg)?.id;

      if (keepImgUploadId) {
        newSelectedSales = [keepImgUploadId];
      }
    }

    /**
     * 由于京东返回的销售属性ID会变化，所以需要进行重置
     */
    const specList: typeof originalSpecList = {};
    const rolloutSkuList: typeof originalRolloutSkuList = [];

    distributionSku.forEach((item) => {
      const { stock, price } = getDefaultValueBySku(item, data?.data);

      const saleId = newSelectedSales?.[0];

      const valueId = uuidv4();

      if (saleId) {
        if (!specList[saleId]) {
          specList[saleId] = [];
        }

        specList[saleId].push({
          id: valueId,
          label: data?.data?.skuNameCutOff
            ? interceptByCharacterCount(item?.distributionSkuName, 25)
            : item.distributionSkuName,
          img: item.imageUrl ? [echoUploadImg(item.imageUrl)] : undefined,
        });
      }

      const sku: RolloutSku = {
        // 这里使用这样是因为处理无规格没有 rowKey 的问题
        id: uuidv4(),
        skuId: item.id,
        skuName: item.distributionSkuName,
        quantity: stock,
        price,
        extPrice: goodsInfo?.price,
      };

      if (saleId) {
        sku.props = {
          [saleId]: valueId,
        };
      }

      rolloutSkuList.push(sku);
    });

    const formConfig = getJDCategoryGenLogic(schemaData);
    setFormConfig(formConfig);

    form.resetFields();
    console.log('specList', specList);

    form.setFieldsValue({
      ...restValues,
      catProp: getOuterCategoryAttributes(goodsInfo ?? {}, formConfig),
      features: newFeatures,
      selectedSales: newSelectedSales,
      specList,
      rolloutSkuList,
    });
  };

  /**
   * 平台类目映射:如果有已建立的映射关系，在首次维护铺货资料时映射类目
   */
  usePlatformCategory(
    PlatformTypeEnum.京东,
    platformInfo?.categoryId,
    isInitialLoading,
    data?.exist,
    categoryForm,
    handleCategoryValueChange,
  );

  const handleOk = (isRollout = false) => {
    Promise.all([categoryForm.validateFields(), form.validateFields()])
      .then(async ([{ categoryList }, values]) => {
        const {
          descriptionList = [],
          imageList = [],
          specList = {},
          itemNum,
          rolloutSkuList,
          catProp = {},
          selectedSales,
          features,
          title,
          brandList,
          ...restValues
        } = values;

        const isExistOriginalSku = rolloutSkuList?.some((item) =>
          originalSkuIds.includes(item.skuId),
        );

        if (!isExistOriginalSku) {
          msgError('【销售规格-书链通规格】至少添加1个当前平台资料下的规格');
          return;
        }

        if (!platformInfo?.id) {
          return;
        }

        const categoryLeafId = categoryList?.at(-1)?.value ?? '';
        const newCategoryList = categoryList?.map((item) => ({
          categoryName: item.label,
          categoryId: item.value,
        }));

        const imgUrls = (imageList ?? [])
          .filter((item: UploadFile) => item.status === UploadStatus.Done)
          .map((item: UploadFile) => item.url);

        /**
         * 存储所有的规格图： key 为规格值；value 为图片 url list
         * 暂时只考虑，最多一个销售属性支持图片上传
         */
        const saleAttrsImgMap: Record<string, string[]> = {};
        const uploadImgId = salesConfig
          ?.filter((item) => selectedSales?.includes(item.id))
          .find((item) => item.isImg)?.id;

        // 前端使用的字段，后端没有相关的逻辑。主要是为了回显便于知道是哪个销售属性的图片
        const saleAttrIdWhichBindImg = uploadImgId;

        if (uploadImgId) {
          // 处理规格图
          const saleSpecList = specList[uploadImgId];

          (saleSpecList ?? []).forEach((saleSpec) => {
            const { label, img } = saleSpec;

            if (label) {
              saleAttrsImgMap[label] = (img ?? [])
                .filter((item) => item.status === UploadStatus.Done)
                .map((item: UploadFile) => item.url!);
            }
          });
        }

        /**
         * 存储销售属性
         * - key 为sku的id
         * - attrValueSeqNo 在相同销售属性的规格中递增，从 1 开始递增
         * - attrValue 为对应的规格值
         * - attrId 为销售属性的id，平台值
         */
        const skuSaleAttrs: Record<
          string,
          { attrId: string; attrValueAlias: string; attrValueSeqNo: number }[]
        > = {};

        if (selectedSales?.length) {
          // 无规格无需此逻辑
          (rolloutSkuList ?? []).forEach((item) => {
            if (!item.skuId) {
              return;
            }

            skuSaleAttrs[item.skuId] = [];

            selectedSales.forEach((attrId: string) => {
              const targetIndex = specList[attrId]?.findIndex(
                (spec) => spec.id === item.props?.[attrId],
              );
              const targetSpec = specList[attrId]?.find(
                (spec) => spec.id === item?.props?.[attrId],
              );

              if (!isNil(targetIndex) && !isNil(targetSpec) && item.skuId) {
                skuSaleAttrs[item.skuId].push({
                  attrId,
                  attrValueAlias: targetSpec.label || '',
                  attrValueSeqNo: targetIndex + 1,
                });
              }
            });
          });
        }

        const newSkuList = rolloutSkuList?.map((item) => {
          return {
            id: item.skuId,
            name: item.skuName,
            price: item.price,
            quantity: item.quantity,
            extPrice: item.extPrice,
          };
        });

        const desc = formatImageToHtml(descriptionList);

        const newFeatures = Object.keys(features ?? {}).map((el) => {
          return {
            key: el,
            value: features?.[el],
          };
        });

        const multiCateProps = Object.keys(catProp)
          .map((el) => {
            const attrValues: string[] = [];
            const expands: string[] = [];
            const units: string[] = [];

            if (!isNilOrEmptyString(catProp[el])) {
              const value = catProp[el];

              const target = formConfig.find(
                (item) => item.formItemProps?.name?.at(-1) === el,
              );

              if (target?.type === ValueTypeEnum.日期) {
                let format = 'YYYY-MM-DD';

                if (target.fieldProps?.picker === 'month') {
                  format = 'YYYY-MM';
                }

                if (target.fieldProps?.picker === 'year') {
                  format = 'YYYY';
                }

                if (target.fieldProps?.showTime) {
                  format = 'YYYY-MM-DD HH:mm:ss';
                }

                attrValues.push(dayjs(value as Dayjs).format(format));
                expands.push('');
                units.push('');
              } else if (
                target?.type === ValueTypeEnum.下拉 &&
                target.fieldProps?.mode === 'multiple' &&
                Array.isArray(value)
              ) {
                value.forEach((item) => {
                  attrValues.push(item);
                  expands.push('');
                  units.push('');
                });
              } else {
                attrValues.push(value as string);
                expands.push('');
                units.push('');
              }

              return {
                attrId: el,
                attrValues,
                expands,
                units,
              };
            }
          })
          .filter(Boolean);

        const brandParams = !isNil(brandList)
          ? {
              brands: brandList
                .filter((val) => !isNil(val.brandObj))
                ?.map(({ brandObj, id, shopName }) => {
                  return {
                    brandId: Number(brandObj.value),
                    brandName: brandObj.label,
                    shopId: Number(id),
                    shopName,
                  };
                }),
            }
          : {};

        /***
         * 请求参数构造
         */
        const params = {
          ...restValues,
          platformDistributionSpuId: platformInfo?.id,
          platformDistributionSpuNo: platformInfo?.distributionSpuCode,
          categoryLeafId,
          categoryList: newCategoryList,
          //***京东三级目录 */
          thirdCategoryId: categoryList?.at(2)?.value || '',
          title,
          brandId: '', //品牌id
          itemNum, //商品货号
          imgUrls, //商品主图
          introduction: desc, //pc商品介绍
          rolloutSkuList: newSkuList,
          features: newFeatures,
          multiCateProps,
          saleAttrIdWhichBindImg,
          saleAttrsImgMap,
          skuSaleAttrs,
          weight: !isNil(restValues?.weight)
            ? round(Number(restValues.weight), 3)
            : undefined,
          ...brandParams,
        };

        const { success } = await saveJDConfig({
          platformType: PlatformTypeEnum.京东,
          platformDistributionSpuId: platformInfo?.id,
          platformCategoryId: categoryLeafId,
          dataValue: JSON.stringify(params),
        });

        if (success) {
          msgSuccess('保存成功');

          if (newCategoryList) {
            // 保存类目列表
            saveToLocalStorage(newCategoryList);
          }

          if (isRollout) {
            // 铺货
            platformRolloutRef.current?.begin({
              targetIds: [platformInfo?.id],
              platform: PlatformTypeEnum.京东,
            });
          } else {
            // 直接保存
            updateFormValueToLatest();
          }
        }
      })
      .catch((err) => {
        msgError('请先完善铺货资料');
      });
  };

  const [fieldErrorList, setFieldErrorList] = useState<
    Record<
      string,
      Array<{
        name: string;
        error: string[];
      }>
    >
  >({});

  const valuesChangeRef = useRef<number | null>(null);
  const { onAutoCorrectImages } = useAutoCorrectImages(
    form,
    PlatformTypeEnum.京东,
  );

  const handleValuesChange = useCallback(() => {
    if (valuesChangeRef.current) {
      clearTimeout(valuesChangeRef.current);
    }

    valuesChangeRef.current = setTimeout(() => {
      valuesChangeRef.current = null;

      categoryForm
        .validateFields()
        .finally(() => {
          form
            .validateFields()
            .finally(() => {
              onAutoCorrectImages();

              setFieldErrorList(
                getFieldCheckInfo(form, categoryForm, formConfig),
              );
              updateFormValueToLatest();
            })
            .catch(() => {});
        })
        .catch(() => {});
    }, 500);
  }, [categoryForm, form, formConfig, onAutoCorrectImages]);

  useFieldChange(form, ['specList'], handleValuesChange);
  useFieldChange(form, ['rolloutSkuList'], handleValuesChange);

  useEffect(() => {
    if (!isInitialLoading) {
      handleValuesChange();
    }
  }, [isInitialLoading, handleValuesChange]);

  useUpdateOnSchemaLoad(data, formConfig);

  return (
    <Flex vertical className="relative h-full w-full">
      {!isInitialLoading ? (
        <PlatformInfoContextProvider value={{ data: data?.data }}>
          <Flex flex={1} className="h-0 w-full bg-fill-tertiary pt-xs">
            <VerticalSplitPane
              config={{
                minSize: 250,
                maxSize: 250,
              }}
              leftContext={
                <Flex className="h-full w-full overflow-y-auto bg-white">
                  <FieldCheckInfo
                    config={moduleConfig}
                    errorList={fieldErrorList}
                  />
                </Flex>
              }
              rightContext={
                <Flex
                  vertical
                  gap={8}
                  flex={1}
                  className="ml-[6px] h-full w-full overflow-y-auto"
                >
                  <Form
                    id="1745228576460"
                    form={categoryForm}
                    autoFocusField
                    labelCol={{ flex: `${LABEL_WIDTH}px` }}
                    className="w-full"
                    onValuesChange={handleValuesChange}
                  >
                    <FormGroupWrapWrapper
                      id={ModuleConfig.商品类目}
                      title="商品类目"
                    >
                      <ConfigForm
                        proportion={1}
                        list={[
                          {
                            formItemProps: {
                              label: '商品分类',
                              name: 'categoryList',
                              wrapperCol: { span: 12 },
                              rules: [
                                {
                                  required: true,
                                  message: '请选择商品分类',
                                },
                              ],
                              extra: (
                                <RecentlyUsedCategory
                                  categories={categories}
                                  setCategories={setCategories}
                                  onCategorySelect={(category) => {
                                    categoryForm.setFieldValue(
                                      'categoryList',
                                      category?.map((item) => ({
                                        value: item.categoryId,
                                        label: item.categoryName,
                                      })),
                                    );
                                    void categoryForm.validateFields();

                                    void handleCategoryValueChange(
                                      category[category.length - 1]?.categoryId,
                                    );
                                  }}
                                  platformType={PlatformTypeEnum.京东}
                                />
                              ),
                            },
                            renderFormItem: () => (
                              <PlatformGoodsCategories
                                categories={categories}
                                setCategories={setCategories}
                                platformType={PlatformTypeEnum.京东}
                                onValueChange={handleCategoryValueChange}
                              />
                            ),
                          },
                        ]}
                      />
                    </FormGroupWrapWrapper>
                  </Form>
                  <Form
                    id="1745228587935"
                    form={form}
                    autoFocusField
                    labelCol={{ flex: `${LABEL_WIDTH}px` }}
                    className="w-full"
                    onValuesChange={handleValuesChange}
                  >
                    <Flex vertical gap={8}>
                      <FormGroupWrapWrapper
                        id={ModuleConfig.基础信息}
                        title="基础信息"
                      >
                        <ConfigForm
                          proportion={1}
                          list={[
                            {
                              type: 'input',
                              formItemProps: {
                                label: '商品标题',
                                name: 'title',
                                required: true,
                                rules: [
                                  () => ({
                                    validator(_, value?: string) {
                                      const len = value?.length || 0;

                                      if (!len) {
                                        return Promise.reject(
                                          new Error('商品标题必填'),
                                        );
                                      }

                                      if (len > 100) {
                                        return Promise.reject(
                                          new Error('商品标题最多填写100个字'),
                                        );
                                      }

                                      return Promise.resolve();
                                    },
                                  }),
                                ],
                                wrapperCol: { span: 12 },
                              },
                              fieldProps: {
                                showCount: true,
                                count: {
                                  max: 100,
                                },
                              },
                            },
                            {
                              type: 'input',
                              formItemProps: {
                                label: '货号',
                                name: 'itemNum',
                                rules: [
                                  () => ({
                                    validator(_, value?: string) {
                                      const len = value?.length || 0;

                                      if (len > 50) {
                                        return Promise.reject(
                                          new Error('货号最多填写50个字'),
                                        );
                                      }

                                      return Promise.resolve();
                                    },
                                  }),
                                ],
                                wrapperCol: { span: 12 },
                              },
                              fieldProps: {
                                showCount: true,
                                count: {
                                  max: 50,
                                },
                              },
                            },
                          ]}
                        />
                        <Condition visible={!!shopList.length}>
                          <Form.Item
                            wrapperCol={{ span: 12 }}
                            label="品牌"
                            name="brandList"
                          >
                            <Form.List name="brandList">
                              {(fields) => {
                                return (
                                  <Flex vertical>
                                    {fields.map((field) => (
                                      <Flex vertical key={field.key}>
                                        <div>
                                          {shopList[field.name]?.shopName}
                                        </div>
                                        <Form.Item
                                          name={[field.name, 'brandObj']}
                                        >
                                          <LocalSearchSelect
                                            showSearch
                                            allowClear
                                            labelInValue
                                            placeholder="请选择"
                                            options={
                                              shopList[field.name]?.brandOptions
                                            }
                                          />
                                        </Form.Item>
                                      </Flex>
                                    ))}
                                  </Flex>
                                );
                              }}
                            </Form.List>
                          </Form.Item>
                        </Condition>
                      </FormGroupWrapWrapper>
                      <FormGroupWrapWrapper
                        id={ModuleConfig.类目属性}
                        title="类目属性"
                      >
                        <CategoryAttributes list={formConfig} />
                      </FormGroupWrapWrapper>
                      <FormGroupWrapWrapper
                        id={ModuleConfig.图文信息}
                        title="图文信息"
                      >
                        <ConfigForm
                          proportion={1}
                          list={[
                            {
                              type: 'mediaUpload',
                              formItemProps: {
                                label: 'SPU主图',
                                name: 'imageList',
                                required: true,
                                rules: [
                                  {
                                    required: true,
                                    message: '请上传商品详情',
                                  },
                                  ...(imageValidatorRules ?? []),
                                ],
                                extra: (
                                  <Flex vertical>
                                    <Typography.Text className="text-description">
                                      1.
                                      最少上传1张，仅支持png/jpg/jpeg格式，比例1:1，宽高均大于480px，大小3M内
                                    </Typography.Text>
                                    <Typography.Text className="text-description">
                                      2.
                                      支持批量上传图片，最多上传50张图片，其中前10张会作为商品主图展示，可拖拽调整主图顺序
                                    </Typography.Text>
                                  </Flex>
                                ),
                              },
                              fieldProps: {
                                canCrop: true,
                                maxCount: 50,
                                maxSingleSize: MAX_AUTO_CORRECT_IMAGE_SIZE,
                                checkAfterUpload: true,
                                customUploadType: {
                                  'image/png': ['.png'],
                                  'image/jpeg': ['.jpg', '.jpeg'],
                                },
                                checkRules: {
                                  acceptSuffix: ['.png', '.jpg', '.jpeg'],
                                  whRatio: ['1:1'],
                                  minImageSize: { width: 480, height: 480 },
                                  maxSize: 3,
                                },
                                extraTagInfo: {
                                  maxCount: 10,
                                  title: '主图',
                                },
                                topAreaRender: (
                                  <ReferenceCommonPlatformImage
                                    type="mainImages"
                                    form={form}
                                    updateFields="imageList"
                                    classname="leading-8"
                                  />
                                ),
                                extraElementRender: (props: any) => (
                                  <PlatformSelectPackages
                                    {...props}
                                    accept={['.png', '.jpg', '.jpeg']}
                                  />
                                ),
                              },
                            },
                            {
                              type: 'mediaUpload',
                              formItemProps: {
                                label: '商品详情',
                                name: 'descriptionList',
                                required: true,
                                rules: [
                                  {
                                    required: true,
                                    message: '请上传图片',
                                  },
                                  ...(imageValidatorRules ?? []),
                                ],
                                extra: (
                                  <Flex vertical>
                                    <Typography.Text className="text-description">
                                      1.
                                      仅支持png，jpg，jpeg格式；单张详情图宽度不低于480px，大小3M内
                                    </Typography.Text>
                                    <Typography.Text className="text-description">
                                      2.
                                      支持批量上传图片，最多上传50张图片，可拖拽调整图片顺序
                                    </Typography.Text>
                                  </Flex>
                                ),
                              },
                              fieldProps: {
                                canCrop: true,
                                maxCount: 50,
                                maxSingleSize: MAX_AUTO_CORRECT_IMAGE_SIZE,
                                customUploadType: {
                                  'image/png': ['.png'],
                                  'image/jpeg': ['.jpg', '.jpeg'],
                                },
                                checkAfterUpload: true,
                                checkRules: {
                                  acceptSuffix: ['.png', '.jpg', '.jpeg'],
                                  maxSize: 3,
                                  minImageSize: { width: 480 },
                                  // maxImageSize: { height: 1500 },
                                },
                                topAreaRender: (
                                  <ReferenceCommonPlatformImage
                                    type="detailImages"
                                    form={form}
                                    updateFields="descriptionList"
                                    classname="leading-8"
                                  />
                                ),
                                extraElementRender: (props: any) => (
                                  <PlatformSelectPackages
                                    {...props}
                                    accept={['.png', '.jpg', '.jpeg']}
                                  />
                                ),
                              },
                            },
                          ]}
                        />
                      </FormGroupWrapWrapper>
                      <FormGroupWrapWrapper
                        id={ModuleConfig.销售属性}
                        title="销售属性"
                      >
                        <PriceAndStock
                          skuNameCutOff={data?.data?.skuNameCutOff}
                          salesConfig={salesConfig}
                          categoryList={categoryList}
                        />
                      </FormGroupWrapWrapper>
                      <FormGroupWrapWrapper
                        id={ModuleConfig.售后物流及其他}
                        title="售后物流及其他"
                      >
                        <Flex className="pl-[23px]">
                          <Typography.Text className="text-description">
                            如果铺货的时候使用了【按重量】计费的运费模板，则“商品毛重”字段必填，如果使用了【按体积】，则“长宽高”字段必填，否则会导致铺货失败
                          </Typography.Text>
                        </Flex>
                        <ConfigForm
                          proportion={1}
                          list={[
                            {
                              type: 'inputNumber',
                              formItemProps: {
                                label: '[包装]长(mm)',
                                name: 'length',
                                wrapperCol: { span: 12 },
                              },

                              fieldProps: {
                                placeholder: '请输入1到99999之间的整数',
                                min: 1,
                                max: 99999,
                                precision: 0,
                              },
                            },
                            {
                              type: 'inputNumber',
                              formItemProps: {
                                label: '[包装]宽(mm)',
                                name: 'width',
                                wrapperCol: { span: 12 },
                              },

                              fieldProps: {
                                placeholder: '请输入1到99999之间的整数',
                                min: 1,
                                max: 99999,
                                precision: 0,
                              },
                            },
                            {
                              type: 'inputNumber',
                              formItemProps: {
                                label: '[包装]高(mm)',
                                name: 'height',
                                wrapperCol: { span: 12 },
                              },

                              fieldProps: {
                                placeholder: '请输入1到99999之间的整数',
                                min: 1,
                                max: 99999,
                                precision: 0,
                              },
                            },
                            {
                              type: 'inputNumber',
                              formItemProps: {
                                label: '商品毛重(kg)',
                                name: 'weight',
                                wrapperCol: { span: 12 },
                              },

                              fieldProps: {
                                placeholder: '请输入0.001到9999.999之间的数字',
                                min: 0.001,
                                max: 9999.999,
                                precision: 3,
                              },
                            },
                            {
                              type: 'select',
                              formItemProps: {
                                label: '无理由退货',
                                name: ['features', 'IS_7_TO_RETURN'],
                                rules: [
                                  {
                                    required: true,
                                    message: '请选择无理由退货',
                                  },
                                ],
                                wrapperCol: { span: 12 },
                              },
                              fieldProps: {
                                options: returnOptions,
                              },
                            },
                          ]}
                        />
                      </FormGroupWrapWrapper>
                    </Flex>
                  </Form>
                </Flex>
              }
            />
          </Flex>
          <Flex
            flex="none"
            justify="end"
            gap={8}
            className="bg-white px-base pb-sm pt-xs"
          >
            <Button size="large" onClick={closeActiveTab}>
              取消
            </Button>
            <Button
              size="large"
              type="primary"
              disabled={!data}
              loading={isSaveLoading}
              onClick={() => handleOk(false)}
            >
              保存
            </Button>
            <Button
              size="large"
              type="primary"
              authId="952"
              disabled={!data}
              loading={isSaveLoading}
              onClick={() => handleOk(true)}
            >
              铺货到店铺
            </Button>
          </Flex>
          {isSchemaListLoading ? (
            <Flex className="absolute left-0 top-0 flex h-full w-full items-center justify-center bg-black/20">
              <Spin />
            </Flex>
          ) : null}
        </PlatformInfoContextProvider>
      ) : (
        <Spin className="flex h-full w-full items-center justify-center" />
      )}
    </Flex>
  );
};
