import {
  Button,
  Flex,
  Form,
  FullSpin,
  Modal,
  msgError,
  msgInfo,
  msgSuccess,
  Spin,
  type ModalRef,
  type UploadFile,
} from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';
import { useSetState } from 'ahooks';
import {
  getTMProductByName,
  platformCategoryAttributes,
  platformRolloutGoodsDataSave,
  platformRolloutShopInfo,
  type TaobaoSchemaDTO,
  type TMProductByNameDTO,
} from '@slt/services';
import { PlatformTypeEnum } from '@slt/utils';
import { useGoodsStoreInfoContext } from '../../../context';
import {
  brandId,
  findBrandValueInCatPropConfig,
  formatDetailData,
  formatInitialBaseInfo,
  formatInitialDarwinSkuInfo,
  formatInitialSkuInfo,
  getConfigBySchema,
  getOuterCategoryAttributes,
  isDarwinSkuBySchema,
  isImageSchemaById,
  isSupportCustomizableSaleProp,
  setDescriptionValue,
} from './utils';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { PlatformInfoContextProvider } from '../../platformInfoContext';
import { UploadStatus } from '@slt/upload-core';
import { useRequest } from 'ahooks';
import { net } from '@slt/net';
import { filterSkuPropsBySaleAttribute, formatImageToHtml } from '../utils';
import { useActions } from '@/store/system';
import { InfoEditForm, type TMallInfoEditFormRef } from './InfoEditForm';
import { ProductInfoForm } from './productInfoForm/ProductInfoForm';
import { parseJSON, type CommonRecord } from '@slt/base-utils';
import useRecentlyUsedCategories from '../../useRecentlyUsedCategories';
import { usePlatformCategory } from '../usePlatformCategory';
import { isEmpty } from 'lodash-es';
import type { TmallDarwinSkuFormValues, TmallProductFormValues } from './type';
import { SelectedProducts } from './productInfoForm/SelectedProducts';

export const TmallForm = () => {
  const [schemaList, setSchemaList] = useState<TaobaoSchemaDTO[]>([]);
  const infoEditFormRef = useRef<TMallInfoEditFormRef>(null);
  const { saveToLocalStorage, categories, setCategories } =
    useRecentlyUsedCategories({
      platformType: PlatformTypeEnum.天猫,
    });
  const [isPerfect, setIsPerfect] = useState(false);
  const [loading, setLoading] = useState(false);

  const categoryModalRef = useRef<ModalRef>(null);

  /**当前为多个销售规格属性的场景,类目有多个销售属性
   * 场景1: 只勾选了一个销售规格值不可自定义维护的销售属性，此时不需要自动带入通用铺货资料的 sku;
   * 场景2: 只勾选了一个销售规格值可自定义维护的销售属性，需要自动带入通用铺货资料的 sku；
   * 场景3: 选择2个销售属性
   * */
  const [saleAttributeScenario, setSaleAttributeScenario] = useState<
    'scenario1' | 'scenario2' | 'scenario3' | null
  >(null);
  const [noSkuData, setNoSkuData] = useSetState({
    isNoSku: false, //是否为无规格
    isMultiplePlatformSku: false, //平台铺货资料是否为多个规格
  });

  // 是否为达尔文sku
  const [isDarwinSku, setIsDarwinSku] = useState(false);

  const { closeActiveTab, updateFormValueToLatest } = useActions();

  const [productForm] = Form.useForm<TmallProductFormValues>();
  const [form] = Form.useForm<any>();

  const perfectCategoryList = Form.useWatch('categoryList', productForm);

  const categoryList = Form.useWatch('categoryList', form);

  const categoryId = useMemo(() => {
    return categoryList?.at(-1)?.value ?? perfectCategoryList?.at(-1)?.value;
  }, [perfectCategoryList, categoryList]);

  const { platformInfo, goodsInfo, platformRolloutRef } =
    useGoodsStoreInfoContext();
  const originalSkuIds = useMemo(() => {
    return platformInfo?.distributionSku?.map((item: any) => item.id) ?? [];
  }, [platformInfo]);

  const { data, isLoading: isInitialLoading } = useQuery(
    platformRolloutShopInfo({
      platformType: PlatformTypeEnum.天猫,
      platformDistributionSpuId: platformInfo?.id!,
    }),
  );

  const { runAsync: runAsyncTMProduct } = useRequest(
    (spuIds: string[]) => net.fetch(getTMProductByName({ spuIdList: spuIds })),
    {
      manual: true,
    },
  );

  /**
   * 获取平台 schema
   */
  const { loading: isSchemaListLoading, runAsync: runAsyncSchema } = useRequest(
    (cid: string, spuIds: string) =>
      net.fetch(
        platformCategoryAttributes<TaobaoSchemaDTO[]>({
          platformType: PlatformTypeEnum.天猫,
          categoryId: cid,
          extend: spuIds,
        }),
      ),
    {
      manual: true,
    },
  );

  const skuNameCutOff = useMemo(() => {
    return data?.data?.skuNameCutOff ?? false;
  }, [data]);

  const contextValue = useMemo(() => {
    return {
      noSkuData,
      setNoSkuData,
      productForm,
      runAsyncSchema,
      categoryId,
      skuNameCutOff,
      saleAttributeScenario,
      setSaleAttributeScenario,
    };
  }, [
    noSkuData,
    setNoSkuData,
    productForm,
    runAsyncSchema,
    categoryId,
    skuNameCutOff,
    saleAttributeScenario,
  ]);

  const { mutate, isMutating: isSaveLoading } = useMutation(
    platformRolloutGoodsDataSave,
  );

  /**
   * 避免编辑时先显示上一步
   */
  useLayoutEffect(() => {
    if (data?.exist && data.data) {
      setIsPerfect(true);
    }
  }, [data]);

  /**
   * 平台类目映射:如果有已建立的映射关系，在首次维护铺货资料时映射类目
   */
  usePlatformCategory(
    PlatformTypeEnum.淘宝, //天猫、淘宝共用一个platformType
    platformInfo?.categoryId,
    isInitialLoading,
    data?.exist,
    productForm,
  );

  const handleBack = useCallback(
    (isRecentlyUsedCategory: boolean = false, isEdit: boolean = false) => {
      Modal.confirm({
        title: '提示',
        content: isEdit
          ? '如需修改已选标品，则需要返回上一步重新选择。'
          : '更换类目后，编辑过且尚未保存的商品信息会丢失，确认更换？',
        onOk: () => {
          const values = form.getFieldsValue(true);

          const { categoryList, productList } = values;

          productForm.setFieldsValue({
            categoryList: isRecentlyUsedCategory
              ? infoEditFormRef?.current?.getRecentlyUsedCategory()
              : categoryList,
            selectedProducts: productList,
          });

          form.resetFields();

          setIsPerfect(false);
        },
      });
    },
    [form, productForm],
  );

  /**
   * 编辑时数据回显逻辑
   */
  useEffect(() => {
    if (data?.exist && data.data) {
      setLoading(true);
      const { distributionSku = [] } = platformInfo ?? {};
      const {
        categoryList,
        spuIds,
        locationInfo,
        tmProductId,
        submitSchemaValue,
      } = data.data;

      if (!spuIds) {
        msgError(
          '天猫平台铺货接口升级，已有铺货资料数据和平台升级后的数据不兼容，需要重新维护！',
        );
        setLoading(false);
        handleBack(true, false);
        return;
      }

      const categoryId = categoryList?.at(-1)?.categoryId || '';

      const { prov, city } = locationInfo;

      const newLocationInfo: any[] = [];

      if (prov?.addressId && city?.addressId) {
        newLocationInfo.push({
          value: prov.addressId,
          label: prov.addressName,
        });

        newLocationInfo.push({
          value: city.addressId,
          label: city.addressName,
        });
      }

      const promiseList = [];

      promiseList.push(runAsyncSchema(categoryId, spuIds ?? ''));

      // 兼容老数据（tmProductId）
      const spuIdList =
        spuIds?.split(',') ??
        (tmProductId?.toString() !== '0' ? [tmProductId] : []);

      if (spuIdList.length) {
        promiseList.push(runAsyncTMProduct(spuIdList));
      }

      Promise.all(promiseList)
        .then(([schemaRes, tmProductRes]) => {
          const schemaData = schemaRes?.data as TaobaoSchemaDTO[] | undefined;
          const tmProductData = tmProductRes?.data as
            | TMProductByNameDTO[]
            | undefined;

          const productList =
            tmProductData?.filter((item) =>
              spuIdList.includes(item.dataSchemaValueMap.spuId),
            ) ?? [];

          const submitSchemaValueMap = parseJSON<CommonRecord>(
            submitSchemaValue,
            'object',
          );

          if (schemaData) {
            const isDarwinSku = isDarwinSkuBySchema(schemaData);

            setIsDarwinSku(isDarwinSku);
            setSchemaList(schemaData);
            const {
              catPropConfig,
              propImageConfig,
              salePropConfig: salePropConfigArr,
            } = getConfigBySchema(schemaData);
            const details = formatDetailData(
              submitSchemaValueMap,
              schemaData,
              categoryList,
              isDarwinSku,
              productList,
            );

            const salePropConfig = salePropConfigArr?.filter(
              (item) => !item.id.startsWith('in_prop_'),
            );

            setNoSkuData({
              isNoSku: isEmpty(salePropConfig),
              isMultiplePlatformSku: distributionSku?.length > 1,
            });

            if (!isEmpty(details?.saleProp)) {
              form.setFieldsValue({
                saleAttribute: Object.keys(details?.saleProp),
              });

              if (Object.keys(details?.saleProp)?.length > 1) {
                setSaleAttributeScenario('scenario3');
              } else if (Object.keys(details?.saleProp)?.length === 1) {
                const salePropKey = Object.keys(details?.saleProp)[0];

                // 获取对应的销售属性配置
                const salePropConfig = schemaData
                  .find((item) => item.id === 'sku')
                  ?.fieldList?.filter(
                    (item) =>
                      (item.id.startsWith('prop_') &&
                        item.id !== 'prop_image') ||
                      item.id.startsWith('in_prop_'),
                  );

                const targetSaleProp = salePropConfig?.find(
                  (item) => item.id === salePropKey,
                );

                if (targetSaleProp) {
                  const isSupportCustomizable = isSupportCustomizableSaleProp(
                    targetSaleProp.id,
                    schemaData,
                  );

                  // 根据规则判断场景
                  if (!isSupportCustomizable) {
                    setSaleAttributeScenario('scenario1');
                  } else {
                    setSaleAttributeScenario('scenario2');
                  }
                }
              }
            }

            form.setFieldsValue({
              categoryList: categoryList?.map((item) => ({
                value: item.categoryId,
                label: item.categoryName,
              })),
              locationInfo: newLocationInfo,
              ...details,
              catProp: {
                ...details?.catProp,
                ...(!details?.catProp?.[brandId]
                  ? findBrandValueInCatPropConfig(catPropConfig ?? [])
                  : {}),
              },
              productList,
            });
          }
        })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [data, form, runAsyncSchema, handleBack]);

  useEffect(() => {
    updateFormValueToLatest();
  }, [data, schemaList]);

  const handleOk = async (isRollout = false) => {
    if (!isPerfect) {
      const { needProduct, categoryList, selectedProducts } =
        productForm.getFieldsValue(true) as TmallProductFormValues;

      const firstProduct = selectedProducts?.at(0);
      const productIds = selectedProducts?.map(
        (item) => item.dataSchemaValueMap.spuId,
      );
      const productCategoryList =
        firstProduct?.dataSchemaValueMap?.category_link?.map((item) => ({
          value: item.categoryId,
          label: item.categoryName,
        }));

      const productCategoryId = productCategoryList?.at(-1)?.value;

      if (!firstProduct && needProduct) {
        // 未选择产品同时选择类目发品中标记为需要产品
        msgError('请先选择产品');
        return;
      }

      if (firstProduct && categoryId && productCategoryId !== categoryId) {
        // 如果存在选择的产品，则将选择的第一个产品作为主产品，使用其的类目信息

        msgInfo('当前商品类目与标品类目不一致，已自动为你更换为所选标品类目');

        form.setFieldValue('categoryList', productCategoryList);
      }

      const finalCategoryList = productCategoryList ?? categoryList;
      const finalCategoryId = finalCategoryList?.at(-1)?.value!;

      const { data: schemaData } = await runAsyncSchema(
        finalCategoryId,
        productIds?.length ? productIds.toString() : '0',
      );

      if (schemaData) {
        setSchemaList(schemaData);
      }

      const baseInfo = formatInitialBaseInfo(platformInfo, data?.data);
      const { catPropConfig } = getConfigBySchema(schemaData);

      form.setFieldsValue({
        ...baseInfo,
        catProp: {
          ...getOuterCategoryAttributes(goodsInfo ?? {}, catPropConfig ?? []),
          ...findBrandValueInCatPropConfig(catPropConfig ?? []),
        },
        productList: selectedProducts,
        categoryList: finalCategoryList,
      });

      const isDarwinSku = isDarwinSkuBySchema(schemaData);

      setIsDarwinSku(isDarwinSku);

      if (isDarwinSku) {
        const skuInfo = formatInitialDarwinSkuInfo(selectedProducts);

        form.setFieldsValue({
          ...skuInfo,
        });
      } else {
        const { salePropConfig, propImageConfig } =
          getConfigBySchema(schemaData);

        const { distributionSku = [] } = platformInfo ?? {};

        setNoSkuData({
          isNoSku: !salePropConfig?.length,
          isMultiplePlatformSku: distributionSku.length > 1,
        });

        const skuInfo = formatInitialSkuInfo(
          platformInfo,
          schemaData ?? [],
          data?.data,
          propImageConfig,
          setSaleAttributeScenario,
          data?.data.skuNameCutOff,
        );

        if (skuInfo) {
          form.setFieldsValue({
            ...skuInfo,
          });
        }
      }

      productForm.resetFields();

      setIsPerfect(true);
    } else {
      form.validateFields().then(async (values) => {
        const {
          categoryList,
          locationInfo,
          invoice = [],
          afterSaleService = [],
          imageList = [],
          descriptionList = [],
          catProp,
          saleProp,
          sku: skuListArr = [],
          saleAttribute = [],
          productSpec,
          ...restValues
        } = values;

        // 根据销售属性过滤SKU列表中的props
        const skuList = filterSkuPropsBySaleAttribute(
          skuListArr,
          saleAttribute,
        );

        const isExistOriginalSku = skuList.some((item: any) =>
          originalSkuIds.includes(item.skuId),
        );

        if (!isExistOriginalSku) {
          msgError('【销售规格-书链通规格】至少添加1个当前平台资料下的规格');
          return;
        }

        // 非托管未进行挂载
        const productList = form.getFieldValue('productList');

        const spuIds = productList?.length
          ? productList
              .map((item: TMProductByNameDTO) => item.dataSchemaValueMap.spuId)
              .toString()
          : '';

        const categoryLeafId = categoryList?.at(-1)?.value;

        const newCategoryList = categoryList?.map((item: any) => ({
          categoryName: item.label,
          categoryId: item.value,
        }));

        const newLocationInfo: CommonRecord = {};
        const location: CommonRecord = {};

        newLocationInfo.prov = {
          addressId: locationInfo[0]?.value,
          addressName: locationInfo[0]?.label,
        };

        location.prov = locationInfo[0]?.label;

        newLocationInfo.city = {
          addressId: locationInfo[1]?.value,
          addressName: locationInfo[1]?.label,
        };

        location.city = locationInfo[1]?.label;

        const rolloutSkuList = skuList?.map((item: any) => {
          const { skuId, skuPrice } = item;

          return {
            id: skuId,
            price: skuPrice,
          };
        });

        const has_invoice = (invoice as string[]).includes('has_invoice')
          ? 'true'
          : 'false';

        const has_warranty = (afterSaleService as string[]).includes(
          'has_warranty',
        )
          ? 'true'
          : 'false';

        const sell_promise = (afterSaleService as string[]).includes(
          'sell_promise',
        )
          ? 'true'
          : 'false';

        const item_images = ((imageList ?? []) as UploadFile[])
          .filter((item) => item.status === UploadStatus.Done)
          .reduce(
            (acc, item, index) => {
              acc[`item_image_${index}`] = item.url ?? '';
              return acc;
            },
            {} as Record<string, string>,
          );

        const desc = formatImageToHtml(descriptionList as UploadFile[]);

        const propImages: any[] = [];
        const { salePropConfig, propImageConfig } =
          getConfigBySchema(schemaList);

        const imageSalePropSchema = salePropConfig?.find(
          (item) =>
            saleAttribute.includes(item.id) &&
            isImageSchemaById(propImageConfig, item.id),
        );

        if (imageSalePropSchema && saleProp) {
          const imageSaleProp = saleProp[imageSalePropSchema.id];

          imageSaleProp.forEach((item: any) => {
            const isInPropValue =
              salePropConfig?.some(
                (item) => item.id === `in_${imageSalePropSchema.id}`,
              ) && Number(item?.value) < 0;

            if (propImageConfig?.fieldList?.[0]) {
              if (isInPropValue) {
                if (propImageConfig?.fieldList?.[1]) {
                  propImages.push({
                    [propImageConfig.fieldList[0].id]: '-1',
                    [propImageConfig.fieldList[1].id]: item?.label,
                    prop_image: item?.img?.[0]?.url || undefined,
                  });
                }
              } else {
                propImages.push({
                  [propImageConfig.fieldList[0].id]: item?.value,
                  prop_image: item?.img?.[0]?.url || undefined,
                });
              }
            }
          });
        }

        const sku = skuList?.map((item: any, index: number) => {
          const {
            props,
            skuId,
            skuName,
            skuQuality,
            skuPrice,
            skuQuantity,
            skuBarcode,
            skuPicture,
          } = item;

          const newProps = Object.entries(props ?? {}).reduce(
            (acc: Record<string, string>, [key, value]: any[]) => {
              const targetSaleProp: TaobaoSchemaDTO = saleProp[key].find(
                (item: TaobaoSchemaDTO) => item.id === value,
              );

              // 只输入类型；在ui上，只有其他选项值的也处理成了输入，这里通过 schema 进行判断
              const isInput = targetSaleProp.type === 'INPUT';

              if (isInput) {
                acc[key] = targetSaleProp?.label;

                return acc;
              }

              /**
               * 是否是 in_prop_xx 的值
               * 出现的场景在：prop_xx 下拉中选择 其他(-1)，则 in_prop_xx 为输入框
               * 此时在 saleProp 的 value 中为负数
               */
              const isInPropValue =
                salePropConfig?.some((item) => item.id === `in_${key}`) &&
                Number(targetSaleProp?.value) < 0;

              if (isInPropValue) {
                acc[key] = '-1';
                acc[`in_${key}`] = targetSaleProp?.label;
              } else {
                acc[key] = targetSaleProp?.value;
              }

              return acc;
            },
            {} as Record<string, string>,
          );

          const pictureUrl = skuPicture?.[0]?.url;

          // SKU搜索主图 接口要求格式
          const picture = pictureUrl ? { skuPicture_0: pictureUrl } : undefined;

          if (isDarwinSku) {
            const targetProductProps: TmallDarwinSkuFormValues['productSpec'][number] =
              productSpec.find(
                // skuListArr 才有 props.productSpec，skuList 里面已经被过滤了
                (item: TmallDarwinSkuFormValues['productSpec'][number]) =>
                  item.uid === skuListArr[index].props.productSpec,
              );

            let skuType: 'combine_cspu' | 'cspu' = 'cspu';
            let cspuId: string | undefined = undefined;
            let skuCombineContent: string[] | undefined = undefined;
            let attributes:
              | Record<string, { size: number; displayName: string }>
              | undefined = undefined;

            const propImage = targetProductProps?.img?.length
              ? targetProductProps?.img[0]?.url
              : undefined;

            if (targetProductProps) {
              if (targetProductProps.isGroup) {
                // 组合sku
                skuType = 'combine_cspu';
                skuCombineContent = targetProductProps.skuCombineContent.map(
                  (item) => item.cspu.value,
                );
                attributes = targetProductProps.skuCombineContent.reduce(
                  (
                    acc: Record<string, { size: number; displayName: string }>,
                    item,
                  ) => {
                    acc[item.cspu.value] = {
                      size: item.size,
                      displayName: item.cspu.label,
                    };
                    return acc;
                  },
                  {},
                );
              } else {
                skuType = 'cspu';
                cspuId = targetProductProps.cspuId;
              }
            }

            return {
              ...newProps,
              sku_id: skuId,
              skuName,
              sku_price: skuPrice,
              skuPicture: picture,
              sku_quantity: skuQuantity,
              sku_type: skuType,
              prop_image: propImage,
              cspuId,
              skuCombineContent,
              attributes,
            };
          }

          return {
            ...newProps,
            sku_id: skuId,
            skuName,
            sku_quality: skuQuality,
            sku_price: skuPrice,
            sku_quantity: skuQuantity,
            sku_barcode: skuBarcode,
            skuPicture: picture,
          };
        });

        const params = {
          ...restValues,
          location,
          has_invoice,
          has_warranty,
          sell_promise,
          ...catProp,
          item_images,
          description: setDescriptionValue(schemaList, desc),
          [isDarwinSku ? 'darwin_sku' : 'sku']: sku,
          // darwin sku 需要直接传在 sku 上
          ...(!isDarwinSku && propImageConfig?.id && propImages?.length
            ? {
                [propImageConfig.id]: propImages,
              }
            : {}),
        };

        const { success } = await mutate({
          platformType: PlatformTypeEnum.天猫,
          platformDistributionSpuId: platformInfo?.id!,
          platformCategoryId: categoryLeafId,
          dataValue: JSON.stringify({
            categoryLeafId,
            categoryList: newCategoryList,
            spuIds,
            locationInfo: newLocationInfo,
            rolloutSkuList,
            noneSaleProp: !saleAttribute?.length,
            submitSchemaValue: JSON.stringify(params),
          }),
        });

        if (success) {
          msgSuccess('保存成功');
          // 保存类目列表
          saveToLocalStorage(newCategoryList);
          if (isRollout) {
            // 铺货
            platformRolloutRef.current?.begin({
              targetIds: [platformInfo?.id!],
              platform: PlatformTypeEnum.天猫,
            });
          } else {
            // 直接保存
            updateFormValueToLatest();
          }
        }
      });
    }
  };

  return (
    <Flex vertical className="relative h-full w-full">
      {!isInitialLoading ? (
        <PlatformInfoContextProvider
          value={{ data: data?.data, ...contextValue }}
        >
          <Flex flex={1} className="h-0 overflow-y-auto">
            {isPerfect ? (
              <InfoEditForm
                ref={infoEditFormRef}
                isDarwinSku={isDarwinSku}
                categories={categories}
                setCategories={setCategories}
                schemaList={schemaList}
                form={form}
                onBack={handleBack}
              />
            ) : (
              <ProductInfoForm
                categories={categories}
                setCategories={setCategories}
                defaultIsbn={goodsInfo?.isbn}
                categoryModalRef={categoryModalRef}
                form={productForm}
              />
            )}
          </Flex>
          <Flex
            flex="none"
            justify="space-between"
            gap={8}
            className="bg-white px-base pb-sm pt-xs"
          >
            {isPerfect ? <div /> : <SelectedProducts form={productForm} />}
            <Flex gap={8}>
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
                {isPerfect ? '保存' : '下一步'}
              </Button>
              {isPerfect ? (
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
              ) : null}
            </Flex>
          </Flex>
        </PlatformInfoContextProvider>
      ) : (
        <Spin className="flex h-full w-full items-center justify-center" />
      )}
      <FullSpin spinning={loading || isSchemaListLoading} />
    </Flex>
  );
};
