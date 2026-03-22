import {
  Button,
  Checkbox,
  ConfigForm,
  Flex,
  Form,
  FROM_ITEM_ERROR_PLACEHOLDER,
  getSpecialCounts,
  imageValidatorAllMaxSizeRules,
  imageValidatorRules,
  interceptExceedFormatter,
  MAX_AUTO_CORRECT_IMAGE_SIZE,
  Modal,
  msgError,
  msgSuccess,
  Spin,
  Typography,
  VerticalSplitPane,
  type ModalRef,
  type UploadFile,
} from '@slt/base-ui';
import { CategoryAttributes } from './CategoryAttributes';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicPlatformCategoryMappingList,
  platformCategoryAttributes,
  platformRolloutGoodsDataSave,
  platformRolloutShopInfo,
  type TaobaoSchemaDTO,
} from '@slt/services';
import {
  DataImageNumberType,
  echoUploadImg,
  PlatformTypeEnum,
} from '@slt/utils';
import { useGoodsStoreInfoContext } from '../../../context';
import { PlatformGoodsCategories } from '../PlatformGoodsCategories';
import { taoBaoUrlConfig } from '../constants';
import { GoodsTitleExtra } from './GoodsTitleExtra';
import {
  compareArrayIds,
  formatDetailData,
  generateSalePropAndSkuList,
  getConfigBySchema,
  getFieldCheckInfo,
  getOuterCategoryAttributes,
  getRandomValue,
  ModuleConfig,
  moduleConfig,
} from './utils';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SalesInfo } from './SalesInfo';
import { PlatformInfoContextProvider } from '../../platformInfoContext';
import { UploadStatus } from '@slt/upload-core';
import { useRequest, useSetState } from 'ahooks';
import { net } from '@slt/net';
import { v4 as uuidv4 } from 'uuid';
import {
  filterSkuPropsBySaleAttribute,
  formatImageToHtml,
  getDefaultValueBySku,
} from '../utils';
import { useActions } from '@/store/system';
import { FieldCheckInfo } from '../FieldCheckInfo';
import { PlatformSelectPackages } from '../PlatformSelectPackages';
import { FormGroupWrapWrapper } from '../FormGroupWrapWrapper';
import { useFieldChange } from '../useFieldChange';
import { parseJSON, type CommonRecord } from '@slt/base-utils';
import { isEmpty, isNil, round } from 'lodash-es';
import RecentlyUsedCategory from '../../RecentlyUsedCategory';
import useRecentlyUsedCategories from '../../useRecentlyUsedCategories';
import { usePlatformCategory } from '../usePlatformCategory';
import { ReferenceCommonPlatformImage } from '../ReferenceCommonPlatformImage';
import { useAutoCorrectImages } from '@/hooks/bizHooks';

const LABEL_WIDTH = 100;

export const TaoBaoForm = () => {
  const [schemaList, setSchemaList] = useState<TaobaoSchemaDTO[] | undefined>();
  const { saveToLocalStorage, categories, setCategories } =
    useRecentlyUsedCategories({
      platformType: PlatformTypeEnum.淘宝,
    });
  const { closeAndRefreshPrevTab, closeActiveTab, updateFormValueToLatest } =
    useActions();

  const [categoryForm] = Form.useForm<any>();
  const [form] = Form.useForm<any>();

  const { platformInfo, goodsInfo, platformRolloutRef } =
    useGoodsStoreInfoContext();
  const originalSkuIds = useMemo(() => {
    return platformInfo?.distributionSku?.map((item: any) => item.id) ?? [];
  }, [platformInfo]);

  const [noSkuData, setNoSkuData] = useSetState({
    isNoSku: false, //类目是否为无规格
    isMultiplePlatformSku: false, //平台铺货资料是否为多个规格
  });

  const salesInfoRef = useRef(null);
  /**
   * 获取淘宝平台铺货资料
   */
  const { data, isLoading: isInitialLoading } = useQuery(
    platformRolloutShopInfo({
      platformType: PlatformTypeEnum.淘宝,
      platformDistributionSpuId: platformInfo?.id,
    }),
  );

  /**
   * 获取淘宝平台 schema
   */
  const { loading: isSchemaListLoading, runAsync: runAsyncSchema } = useRequest(
    (cid: string) =>
      net.fetch(
        platformCategoryAttributes<TaobaoSchemaDTO[]>({
          platformType: PlatformTypeEnum.淘宝,
          categoryId: cid,
        }),
      ),
    {
      manual: true,
    },
  );

  /**
   * 编辑时数据回显逻辑
   */
  useEffect(() => {
    if (data?.exist && data.data) {
      categoryForm.setFieldValue(
        'categoryList',
        data.data.categoryList?.map((item) => ({
          value: item.categoryId,
          label: item.categoryName,
        })),
      );

      const categoryId = data.data.categoryList?.at(-1)?.categoryId || '';

      const submitSchemaValueMap = parseJSON<CommonRecord>(
        data.data.submitSchemaValue,
        'object',
      );

      const details = formatDetailData(
        submitSchemaValueMap,
        data?.data.skuNameCutOff,
      );

      form.setFieldsValue(details);
      const { distributionSku = [] } = platformInfo ?? {};

      if (!isEmpty(details?.saleProp)) {
        form.setFieldsValue({
          saleAttribute: Object.keys(details?.saleProp),
        });
      }

      runAsyncSchema(categoryId)
        .then((res) => {
          if (res.data) {
            const newSaleProp = res.data?.find(
              (item) => item.id === 'saleProp',
            )?.fieldList;
            setSchemaList(res.data);

            setNoSkuData({
              isNoSku: !newSaleProp?.length,
              isMultiplePlatformSku: distributionSku?.length > 1,
            });

            if (!isEmpty(details?.saleProp)) {
              if (Object.keys(details?.saleProp)?.length > 1) {
                //多个销售属性
                salesInfoRef?.current?.setSaleAttributeScenario('scenario3');
              } else if (Object.keys(details?.saleProp)?.length === 1) {
                // 判断场景
                const salePropKey = Object.keys(details?.saleProp)[0];

                // 获取对应的销售属性配置
                const salePropConfig = res.data?.find(
                  (item) => item.id === 'saleProp',
                )?.fieldList;
                const targetSaleProp = salePropConfig?.find(
                  (item) => item.id === salePropKey,
                );

                // 判断是否支持上传规格图
                const isSupportImage = targetSaleProp?.rules?.some(
                  (rule) =>
                    rule.name === 'valueAttributeRule' && rule.value === 'img',
                );

                // 判断是否可自定义维护销售规格值
                const options =
                  targetSaleProp?.options
                    ?.map((item) => ({
                      label: item.displayName,
                      value: item.value,
                    }))
                    .filter((item) => item.value !== '-1') ?? [];
                const isCustomizable = options.length === 0;

                // 根据规则判断场景
                if (!isSupportImage && !isCustomizable) {
                  //  只勾选了一个不支持传规格图且销售规格值不可自定义维护的销售属性
                  salesInfoRef?.current?.setSaleAttributeScenario('scenario1');
                } else if (
                  (!isSupportImage && isCustomizable) ||
                  isSupportImage
                ) {
                  // 只勾选了一个不支持传规格图且销售规格值可自定义维护的销售属性 或 只勾选了一个支持传规格图的销售属性
                  salesInfoRef?.current?.setSaleAttributeScenario('scenario2');
                }
              }
            }
          }
        })
        .catch(() => {});
    }
  }, [categoryForm, data, form, runAsyncSchema]);

  // 物流重量默认带入商品第一个规格的重量
  const setGoodsSkuFirstWeight = useCallback(() => {
    const distributionSku = platformInfo?.distributionSku;

    if (distributionSku?.length) {
      form.setFieldsValue({
        deliverWeight: distributionSku[0]?.weight
          ? Number(distributionSku[0]?.weight)
          : undefined,
      });
    }
  }, [form, platformInfo]);

  /**
   * 新增时，自动映射商品标题
   */
  useEffect(() => {
    if (!data?.exist && platformInfo) {
      const title = data?.data.titleCutOff
        ? interceptExceedFormatter(platformInfo?.distributionSpuName, 120)
        : platformInfo?.distributionSpuName;

      const mainImage = platformInfo?.distributionMaterials
        ?.filter(
          (item: any) => item.materialType === DataImageNumberType.MainImage,
        )
        ?.map((item: any) => echoUploadImg(item.url));

      const detailImage = platformInfo?.distributionMaterials
        ?.filter(
          (item: any) => item.materialType === DataImageNumberType.DetailImage,
        )
        ?.map((item: any) => echoUploadImg(item.url));

      setGoodsSkuFirstWeight();

      form.setFieldsValue({
        title: title,
        stuffStatus: data?.data.stuffStatus,
        imageList: mainImage,
        descriptionList: detailImage,
        outerId: platformInfo.distributionSpuCode,
        barcode: goodsInfo?.barcode,
      });
    }
  }, [form, data, platformInfo, goodsInfo, setGoodsSkuFirstWeight]);

  const { afterSaleServiceConfig, catPropConfig, salePropConfig, skuConfig } =
    useMemo(() => getConfigBySchema(schemaList), [schemaList]);

  const { mutate, isMutating: isSaveLoading } = useMutation(
    platformRolloutGoodsDataSave,
  );

  // 用于手动调起分类选择弹窗
  const categoryModalRef = useRef<ModalRef>(null);

  /**
   * 处理分类变化场景
   */
  const handleCategoryValueChange = async (categoryLeafId: string) => {
    const { data: schemaData } = await runAsyncSchema(categoryLeafId);

    // 获取当前表单数据
    const {
      title,
      stuffStatus,
      globalStock,
      saleProp,
      sku,
      price,
      quantity,
      outerId,
      barcode,
      imageList,
      descriptionList,
      deliverWeight,
    } = form.getFieldsValue();

    const newSaleProp = schemaData?.find(
      (item) => item.id === 'saleProp',
    )?.fieldList;

    if (!newSaleProp?.length) {
      /** 无规格时逻辑处理 */

      /**
       * 保留基础 宝贝标题、宝贝类型、采购地、商家编码、商家条形码、图文描述
       */
      setNoSkuData({
        isNoSku: true,
      });
      setSchemaList(schemaData);
      const catProp = schemaData?.find(
        (item) => item.id === 'catProp',
      )?.fieldList;
      const { afterSaleServiceConfig } = getConfigBySchema(schemaData);
      form.resetFields();
      form.setFieldsValue({
        title,
        stuffStatus,
        globalStock,
        // outerId,
        barcode,
        imageList,
        descriptionList,
        deliverWeight,
        quantity,
        afterSaleService: afterSaleServiceConfig.value,
        catProp: getOuterCategoryAttributes(goodsInfo ?? {}, catProp ?? []),
      });

      const { distributionSku = [] } = platformInfo ?? {};

      if (distributionSku?.length) {
        setNoSkuData({
          isMultiplePlatformSku: distributionSku?.length > 1,
        });
        const skuList: any[] = [];
        if (distributionSku?.length === 1) {
          distributionSku.forEach((item: any) => {
            const { stock, price } = getDefaultValueBySku(item, data?.data);

            skuList.push({
              skuName: item.distributionSkuName,
              skuId: item.id,
              skuStock: stock,
              skuPrice: price,
            });
            form.setFieldsValue({
              sku: skuList,
              outerId: distributionSku[0]?.distributionSkuCode,
            });
          });
        } else {
          form.setFieldsValue({
            sku: [{}],
          });
        }
      }
    } else {
      /**
       * 有规格时逻辑处理
       * 如果选择前单规格、选择后单规格则保留：
       *    宝贝标题、宝贝类型、采购地、销售属性（规格值的所有信息）销售规格设置、一口价、总库存、商家编码、商家条形码、图文描述
       * 如果选择为新规格，则保留：
       *    宝贝标题、宝贝类型、采购地、商家编码、商家条形码、图文描述
       */

      salesInfoRef?.current?.setSaleAttributeScenario(null);
      const { distributionSku = [] } = platformInfo ?? {};
      setNoSkuData({
        isNoSku: false,
        isMultiplePlatformSku: distributionSku?.length > 1,
      });

      const oldSaleProp = schemaList?.find(
        (item) => item.id === 'saleProp',
      )?.fieldList;

      const catProp = schemaData?.find(
        (item) => item.id === 'catProp',
      )?.fieldList;

      setSchemaList(schemaData);

      const { afterSaleServiceConfig } = getConfigBySchema(schemaData);

      form.resetFields();
      // 统一需要保留的数据
      form.setFieldsValue({
        title,
        stuffStatus,
        globalStock,
        outerId,
        barcode,
        imageList,
        descriptionList,
        deliverWeight,
        quantity,
        afterSaleService: afterSaleServiceConfig.value,
        catProp: getOuterCategoryAttributes(goodsInfo ?? {}, catProp ?? []),
      });

      if (compareArrayIds(oldSaleProp ?? [], newSaleProp ?? [])) {
        /**
         * 单规格时，需要保留的数据：
         *    销售属性（规格值的所有信息）销售规格设置、一口价、总库存
         */
        form.setFieldsValue({
          saleProp,
          sku,
          price,
          quantity,
        });
      }
      if (newSaleProp.length >= 1) {
        if (distributionSku?.length > 1) {
          let imgAttributes = [];
          //平台返回了类目仅返回了1个销售属性时,如果平台资料有多个规格，则默认勾选返回的销售属性
          if (newSaleProp.length === 1) {
            form.setFieldsValue({
              saleAttribute: [newSaleProp[0]?.id],
            });
          } else {
            //平台返回了类目仅返回了多个销售属性时,如果平台资料有多个规格，则默认勾选支持上传图片的销售属性，此时并带入平台铺货资料所有规格
            imgAttributes = newSaleProp
              .filter((item) =>
                item.rules?.some(
                  (rule) =>
                    rule.name === 'valueAttributeRule' && rule.value === 'img',
                ),
              )
              .map((item) => item.id);

            form.setFieldsValue({
              saleAttribute: imgAttributes,
            });
          }

          let filteredSaleProp = newSaleProp;
          let targetAttributeId = newSaleProp[0]?.id;

          // 如果是多属性且有图片属性
          if (newSaleProp.length > 1 && imgAttributes?.length === 1) {
            targetAttributeId = imgAttributes[0];
            filteredSaleProp = newSaleProp?.filter(
              (val) => val.id === targetAttributeId,
            );

            salesInfoRef?.current?.setSaleAttributeScenario('scenario2');
          }

          const { salePropList, skuList, outerId, minPrice } =
            generateSalePropAndSkuList(
              distributionSku,
              filteredSaleProp,
              data?.data,
              data?.data.skuNameCutOff,
            );

          const salePropValue = {
            [targetAttributeId]: salePropList,
          };

          form.setFieldsValue({
            saleProp: salePropValue,
            sku: skuList,
            outerId,
            price: minPrice,
          });
          return;
        }

        const { salePropList, skuList, outerId, minPrice } =
          generateSalePropAndSkuList(
            distributionSku,
            newSaleProp,
            data?.data,
            data?.data.skuNameCutOff,
          );

        form.setFieldsValue({
          saleProp: {
            [newSaleProp[0].id]: salePropList,
          },
          sku: skuList,
          outerId,
          price: minPrice,
        });
      }
    }
  };

  /**
   * 平台类目映射:如果有已建立的映射关系，在首次维护铺货资料时映射类目
   */
  usePlatformCategory(
    PlatformTypeEnum.淘宝,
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
          afterSaleService = [],
          descriptionList = [],
          imageList = [],
          saleProp,
          sku: skuListArr = [],
          catProp,
          saleAttribute = [],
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

        const categoryLeafId = categoryList?.at(-1)?.value;
        const newCategoryList = categoryList?.map((item: any) => ({
          categoryName: item.label,
          categoryId: item.value,
        }));

        const warranty = (afterSaleService as string[]).includes('warranty')
          ? '1'
          : '0';
        const sevenDaySupport = (afterSaleService as string[]).includes(
          'sevenDaySupport',
        )
          ? 'true'
          : 'false';

        const newSaleProp = Object.entries(saleProp ?? {}).reduce(
          (acc: Record<string, string[]>, [key, value]: any[]) => {
            acc[key] = value?.map((item: any) => item.value) ?? [];
            return acc;
          },
          {} as Record<string, string[]>,
        );

        const attributes: Record<string, { inputValue: string; img?: string }> =
          {};

        Object.values(saleProp ?? {}).forEach((value: any) => {
          value?.forEach((item: any) => {
            attributes[item.value] = {
              inputValue: item.label,
              img: item?.img?.[0]?.url || undefined,
            };
          });
        });

        Object.values(catProp ?? {}).forEach((value: any) => {
          if (value?.value) {
            attributes[value?.value] = {
              inputValue: value.label,
            };
          }
        });

        const newCatProp = Object.entries(catProp ?? {}).reduce(
          (acc: Record<string, string>, [key, value]: any[]) => {
            if (value?.value) {
              acc[key] = value.value;
            } else {
              acc[key] = value;
            }

            return acc;
          },
          {} as Record<string, string>,
        );
        const sku = skuList?.map((item: any) => {
          const {
            props,
            skuId,
            skuName,
            skuQuality,
            skuPrice,
            skuStock,
            skuBarcode,
          } = item;

          const newProps = Object.entries(props ?? {}).reduce(
            (acc: Record<string, string>, [key, value]: any[]) => {
              acc[key] = saleProp[key].find(
                (item: any) => item.id === value,
              )?.value;
              return acc;
            },
            {} as Record<string, string>,
          );

          return {
            ...(!isEmpty(newProps) && {
              props: newProps,
            }),
            skuId,
            skuName,
            skuQuality,
            skuPrice,
            skuStock,
            skuBarcode,
          };
        });

        const rolloutSkuList = skuList?.map((item: any) => {
          const { skuId, skuPrice } = item;

          return {
            id: skuId,
            price: skuPrice,
          };
        });

        const images = ((imageList ?? []) as UploadFile[])
          .filter((item) => item.status === UploadStatus.Done)
          .reduce(
            (acc, item, index) => {
              acc[`images_${index}`] = item.url ?? '';
              return acc;
            },
            {} as Record<string, string>,
          );

        const desc = formatImageToHtml(descriptionList as UploadFile[]);

        const { success } = await mutate({
          platformType: PlatformTypeEnum.淘宝,
          platformDistributionSpuId: platformInfo?.id,
          platformCategoryId: categoryLeafId,
          dataValue: JSON.stringify({
            categoryLeafId,
            categoryList: newCategoryList,
            noneSaleProp: !saleAttribute?.length,
            rolloutSkuList,
            submitSchemaValue: JSON.stringify({
              ...restValues,
              catProp: newCatProp,
              ...(!isEmpty(newSaleProp) && {
                saleProp: newSaleProp,
              }),
              sku,
              attributes,
              warranty,
              sevenDaySupport,
              images,
              desc,
              deliverWeight: !isNil(restValues?.deliverWeight)
                ? round(restValues?.deliverWeight, 3)
                : undefined,
            }),
          }),
        });

        if (success) {
          msgSuccess('保存成功');
          // 保存类目列表
          saveToLocalStorage(newCategoryList);
          if (isRollout) {
            // 铺货
            platformRolloutRef.current?.begin({
              targetIds: [platformInfo?.id],
              platform: PlatformTypeEnum.淘宝,
            });
          } else {
            // 直接保存
            updateFormValueToLatest();
          }
        }
      })
      .catch(() => {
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

  const { onAutoCorrectImages } = useAutoCorrectImages(
    form,
    PlatformTypeEnum.淘宝,
  );

  const valuesChangeRef = useRef<number | null>(null);

  const handleValuesChange = useCallback(() => {
    if (valuesChangeRef.current) {
      clearTimeout(valuesChangeRef.current);
    }

    valuesChangeRef.current = setTimeout(() => {
      valuesChangeRef.current = null;

      categoryForm.validateFields().finally(() => {
        form.validateFields().finally(() => {
          onAutoCorrectImages();

          setFieldErrorList(
            getFieldCheckInfo(form, categoryForm, catPropConfig),
          );
          updateFormValueToLatest();
        });
      });
    }, 500);
  }, [categoryForm, form, onAutoCorrectImages, catPropConfig]);

  useFieldChange(form, ['saleProp'], handleValuesChange);
  useFieldChange(form, ['sku'], handleValuesChange);

  useEffect(() => {
    if (!isInitialLoading) {
      handleValuesChange();
    }
  }, [isInitialLoading, handleValuesChange]);

  useEffect(() => {
    updateFormValueToLatest();
  }, [data]);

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
                    id="1736910355354"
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
                                  onCategorySelect={(
                                    category: {
                                      categoryName: string;
                                      categoryId: string;
                                    }[],
                                  ) => {
                                    categoryForm.setFieldValue(
                                      'categoryList',
                                      category?.map((item) => ({
                                        value: item.categoryId,
                                        label: item.categoryName,
                                      })),
                                    );
                                    categoryForm.validateFields();

                                    handleCategoryValueChange(
                                      category[category.length - 1]?.categoryId,
                                    );
                                  }}
                                  platformType={PlatformTypeEnum.淘宝}
                                />
                              ),
                            },
                            renderFormItem: () => (
                              <PlatformGoodsCategories
                                categories={categories}
                                setCategories={setCategories}
                                modalRef={categoryModalRef}
                                platformType={PlatformTypeEnum.淘宝}
                                onValueChange={handleCategoryValueChange}
                              />
                            ),
                          },
                        ]}
                      />
                    </FormGroupWrapWrapper>
                  </Form>
                  <Form
                    id="1736838114251"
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
                              type: 'specialCountsInput',
                              formItemProps: {
                                label: '商品标题',
                                name: 'title',
                                required: true,
                                rules: [
                                  () => ({
                                    validator(_, value) {
                                      const len = getSpecialCounts(value || '');

                                      if (!len) {
                                        return Promise.reject(
                                          new Error('请输入商品标题'),
                                        );
                                      } else if (len > 120) {
                                        return Promise.reject(
                                          new Error(
                                            '商品标题最多填写60个汉字（120个字符）',
                                          ),
                                        );
                                      }

                                      return Promise.resolve();
                                    },
                                  }),
                                ],
                                extra: <GoodsTitleExtra />,
                                wrapperCol: { span: 12 },
                              },
                              fieldProps: {
                                showCount: true,
                                maxLength: 120,
                                isExceed: false,
                              },
                            },
                            {
                              type: 'radio',
                              formItemProps: {
                                label: '宝贝类型',
                                name: 'stuffStatus',
                                initialValue: 5,
                                rules: [
                                  { required: true, message: '请选择宝贝类型' },
                                ],
                              },
                              fieldProps: {
                                options: [
                                  { label: '全新', value: 5 },
                                  { label: '二手', value: 6 },
                                ],
                              },
                            },
                            {
                              type: 'radio',
                              formItemProps: {
                                label: '采购地',
                                name: ['globalStock', 'globalStockNav'],
                                initialValue: 0,
                                extra: (
                                  <Flex>
                                    境外出版物代购类商品或服务属平台禁止发布的信息，
                                    <Typography.Link
                                      href={taoBaoUrlConfig.forbiddenInfo}
                                      target="_blank"
                                    >
                                      点击查看详情
                                    </Typography.Link>
                                  </Flex>
                                ),
                                rules: [
                                  {
                                    required: true,
                                    message: '请选择采购地',
                                  },
                                ],
                              },
                              fieldProps: {
                                options: [
                                  { label: '中国内地', value: 0 },
                                  {
                                    label: '中国港澳台地区及其他国家和地区',
                                    value: 1,
                                    disabled: true,
                                  },
                                ],
                              },
                            },
                          ]}
                        />
                      </FormGroupWrapWrapper>
                      <FormGroupWrapWrapper
                        id={ModuleConfig.类目属性}
                        title="类目属性"
                      >
                        <CategoryAttributes data={catPropConfig} />
                      </FormGroupWrapWrapper>
                      <FormGroupWrapWrapper
                        id={ModuleConfig.销售信息}
                        title="销售信息"
                      >
                        <SalesInfo
                          ref={salesInfoRef}
                          salePropConfig={salePropConfig}
                          skuConfig={skuConfig}
                          noSkuData={noSkuData}
                          skuNameCutOff={data?.data?.skuNameCutOff}
                        />
                      </FormGroupWrapWrapper>
                      <FormGroupWrapWrapper
                        id={ModuleConfig.物流服务}
                        title="物流服务"
                      >
                        <ConfigForm
                          proportion={1}
                          list={[
                            {
                              type: 'checkboxGroup',
                              formItemProps: {
                                label: '售后服务',
                                name: 'afterSaleService',
                              },
                              fieldProps: {
                                children: (
                                  <Flex vertical>
                                    {afterSaleServiceConfig.options.map(
                                      (option) => (
                                        <Flex key={option.value}>
                                          <Checkbox
                                            className="leading-8"
                                            value={option.value}
                                            disabled={option.disabled}
                                          >
                                            {option.label}
                                          </Checkbox>
                                        </Flex>
                                      ),
                                    )}
                                  </Flex>
                                ),
                              },
                            },
                            {
                              type: 'inputNumber',
                              formItemProps: {
                                label: '物流重量(kg)',
                                name: 'deliverWeight',
                                required: false,
                                rules: [
                                  () => ({
                                    validator(_, value) {
                                      return Promise.resolve();
                                    },
                                  }),
                                ],
                                wrapperCol: { span: 12 },
                                extra:
                                  '如果铺货的时候使用了【按重量】计费的运费模板，则“商品重量”字段必填，否则会导致铺货失败',
                              },

                              fieldProps: {
                                placeholder: '请输入0.001到9999.999的数字',
                                min: 0.001,
                                max: 9999.999,
                                precision: 3,
                              },
                            },
                            {
                              type: 'inputNumber',
                              formItemProps: {
                                label: '物流体积(m³)',
                                name: 'deliverVolumn',
                                required: false,
                                rules: [
                                  () => ({
                                    validator(_, value) {
                                      return Promise.resolve();
                                    },
                                  }),
                                ],
                                wrapperCol: { span: 12 },
                                extra:
                                  '如果铺货的时候使用了【按体积】计费的运费模板，则“物流体积”字段必填，否则会导致铺货失败',
                              },

                              fieldProps: {
                                placeholder: '请输入0.00001到999.99999的数字',
                                min: 0.00001,
                                max: 999.99999,
                                precision: 5,
                              },
                            },
                          ]}
                        />
                      </FormGroupWrapWrapper>
                      <FormGroupWrapWrapper
                        id={ModuleConfig.图文描述}
                        title="图文描述"
                      >
                        <ConfigForm
                          proportion={1}
                          list={[
                            {
                              type: 'mediaUpload',
                              formItemProps: {
                                label: '1:1主图',
                                name: 'imageList',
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
                                      图片要求：比例为1:1（宽高不超过10000px），建议1440*1440px及以上；大小10M内；图片格式仅支持png、jpg、jpeg，可拖拽调整主图顺序
                                    </Typography.Text>
                                    <Typography.Text className="text-description">
                                      2.
                                      支持批量上传图片，最多上传50张图片，其中前5张会作为商品主图展示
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
                                  whRatio: ['1:1'],
                                  maxImageSize: {
                                    width: 10000,
                                    height: 10000,
                                  },
                                  acceptSuffix: ['.png', '.jpg', '.jpeg'],
                                  maxSize: 10,
                                },
                                extraTagInfo: {
                                  maxCount: 5,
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
                                label: '商品详情描述',
                                name: 'descriptionList',
                                required: true,
                                rules: [
                                  {
                                    validator: (_, list) => {
                                      if (!list?.length) {
                                        return Promise.reject(
                                          new Error('请上传商品详情'),
                                        );
                                      }

                                      if (
                                        list?.some(
                                          (item: any) =>
                                            item?.checkedInfo?.result === false,
                                        )
                                      ) {
                                        return Promise.reject(
                                          new Error(
                                            FROM_ITEM_ERROR_PLACEHOLDER,
                                          ),
                                        );
                                      }

                                      return Promise.resolve();
                                    },
                                  },
                                ],
                                extra: (
                                  <Flex vertical>
                                    <Typography.Text className="text-description">
                                      1.
                                      【提醒】现在您只需维护PC发布页的详情描述即可，系统会自动生成手机端的商品详情
                                    </Typography.Text>
                                    <Typography.Text className="text-description">
                                      2.
                                      图片宽高≤10000px，图片大小≤5M，支持jpg、jpeg、png格式
                                    </Typography.Text>
                                  </Flex>
                                ),
                              },
                              fieldProps: {
                                canCrop: true,
                                maxCount: 99,
                                maxSingleSize: MAX_AUTO_CORRECT_IMAGE_SIZE,
                                customUploadType: {
                                  'image/png': ['.png'],
                                  'image/jpeg': ['.jpg', '.jpeg'],
                                },
                                checkAfterUpload: true,
                                checkRules: {
                                  maxImageSize: {
                                    width: 10000,
                                    height: 10000,
                                  },
                                  acceptSuffix: ['.png', '.jpg', '.jpeg'],
                                  maxSize: 5,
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
