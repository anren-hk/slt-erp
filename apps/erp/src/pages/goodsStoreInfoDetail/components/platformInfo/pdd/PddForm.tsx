import {
  Button,
  Checkbox,
  ConfigForm,
  Flex,
  Form,
  getSpecialCounts,
  imageValidatorRules,
  interceptByCharacterCount,
  interceptExceedFormatter,
  MAX_AUTO_CORRECT_IMAGE_SIZE,
  msgError,
  msgSuccess,
  Spin,
  Typography,
  VerticalSplitPane,
  type UploadFile,
} from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  pddRolloutInvokeOuterMapMappingGet,
  platformCategoryAttributes,
  platformRolloutGoodsDataSave,
  platformRolloutShopInfo,
  type PddSchemaDTO,
} from '@slt/services';
import {
  DataImageNumberType,
  echoUploadImg,
  PlatformTypeEnum,
} from '@slt/utils';
import { useGoodsStoreInfoContext } from '../../../context';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PlatformInfoContextProvider } from '../../platformInfoContext';
import { useActions } from '@/store/system';
import { FieldCheckInfo } from '../FieldCheckInfo';
import {
  calculateSkuValue,
  formatInitialProperty,
  formatSubmitProperty,
  getFieldCheckInfo,
  getGoodsServiceConfig,
  getOuterCategoryAttributes,
  moduleConfig,
  ModuleConfig,
} from './utils';
import { CategoryAttributes } from './CategoryAttributes';
import { PriceAndStock } from './PriceAndStock';
import { CategoriesWithRecommend } from '../CategoriesWithRecommend';
import { OrderSetting } from './OrderSetting';
import { PlatformSelectPackages } from '../PlatformSelectPackages';
import { useRequest } from 'ahooks';
import { net } from '@slt/net';
import { UploadStatus } from '@slt/upload-core';
import { FormGroupWrapWrapper } from '../FormGroupWrapWrapper';
import { useFieldChange } from '../useFieldChange';
import { isNil, round } from 'lodash-es';
import RecentlyUsedCategory from '../../RecentlyUsedCategory';
import useRecentlyUsedCategories from '../../useRecentlyUsedCategories';
import { usePlatformCategory } from '../usePlatformCategory';
import { useUpdateOnSchemaLoad } from '../useUpdateOnSchemaLoad';
import { ReferenceCommonPlatformImage } from '../ReferenceCommonPlatformImage';
import { useAutoCorrectImages } from '@/hooks/bizHooks';

const LABEL_WIDTH = 100;

export const PddForm = () => {
  const [schemaList, setSchemaList] = useState<PddSchemaDTO | undefined>();
  const [recommendList, setRecommendList] = useState<
    Array<{ value: string; label: string }>[]
  >([]);

  const { saveToLocalStorage, categories, setCategories } =
    useRecentlyUsedCategories({
      platformType: PlatformTypeEnum.拼多多,
    });

  const lastGoodsNameRef = useRef('');

  const { updateFormValueToLatest, closeActiveTab } = useActions();

  const [categoryForm] = Form.useForm<any>();
  const [form] = Form.useForm<any>();

  const categoryList = Form.useWatch('categoryList', categoryForm);

  const categoryLeafId = categoryList?.at(-1)?.value;

  /**
   * 获取平台 schema
   */
  const { loading: isSchemaListLoading, runAsync: runAsyncSchema } = useRequest(
    (cid: string) =>
      net.fetch(
        platformCategoryAttributes<PddSchemaDTO>({
          platformType: PlatformTypeEnum.拼多多,
          categoryId: cid,
        }),
      ),
    {
      manual: true,
    },
  );

  const { platformInfo, goodsInfo, platformRolloutRef } =
    useGoodsStoreInfoContext();

  const originalSkuIds = useMemo(() => {
    return platformInfo?.distributionSku?.map((item: any) => item.id) ?? [];
  }, [platformInfo]);

  const { data, isLoading: isInitialLoading } = useQuery(
    platformRolloutShopInfo({
      platformType: PlatformTypeEnum.拼多多,
      platformDistributionSpuId: platformInfo?.id,
    }),
  );

  const {
    loading: recommendLoading,
    data: recommendData,
    runAsync: runRecommend,
  } = useRequest(
    (goodsName: string) =>
      net.fetch(
        pddRolloutInvokeOuterMapMappingGet({
          outerCatId: platformInfo?.categoryId || '0',
          outerCatName: platformInfo?.categoryName || '',
          outerGoodsName: goodsName,
        }),
      ),
    {
      manual: true,
    },
  );

  useEffect(() => {
    const value = recommendData?.data?.map((item) => ({
      value: item.categoryId,
      label: item.categoryName,
    }));

    setRecommendList(value?.length ? [value] : []);
  }, [recommendData]);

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

      const goodsName = data?.data.titleCutOff
        ? interceptExceedFormatter(distributionSpuName, 60)
        : distributionSpuName;

      const carouselGallery = distributionMaterials
        ?.filter(
          (item: any) => item.materialType === DataImageNumberType.MainImage,
        )
        ?.map((item: any) => echoUploadImg(item.url));

      const detailGallery = distributionMaterials
        ?.filter(
          (item: any) => item.materialType === DataImageNumberType.DetailImage,
        )
        ?.map((item: any) => echoUploadImg(item.url));

      const specList: any[] = [];
      const rolloutSkuList: any[] = [];

      distributionSku.forEach((item: any) => {
        const { stock, price, extPrice } = calculateSkuValue(item, data?.data);

        specList.push({
          id: item.id,
          label: data?.data?.skuNameCutOff
            ? interceptByCharacterCount(item.distributionSkuName, 22)
            : item.distributionSkuName,
          img: item.imageUrl ? [echoUploadImg(item.imageUrl)] : undefined,
        });

        rolloutSkuList.push({
          weight: item?.weight,
          id: item.id,
          quantity: stock,
          price,
          extPrice,
        });
      });

      form.setFieldsValue({
        goodsName,
        outerGoodsId: distributionSpuCode,
        carouselGallery,
        detailGallery,
        specList,
        rolloutSkuList,
        marketPrice: goodsInfo?.price,
        ...(data?.data?.twoPiecesDiscount && {
          twoPiecesDiscount: data.data.twoPiecesDiscount,
        }),
      });

      lastGoodsNameRef.current = goodsName;
      runRecommend(goodsName);
    }
  }, [form, data, platformInfo, goodsInfo, runRecommend]);

  /**
   * 编辑时数据回显逻辑
   */
  useEffect(() => {
    if (data?.exist && data.data) {
      const categoryId = data.data.categoryList?.at(-1)?.categoryId || '';

      runAsyncSchema(categoryId).then(({ data: schemaData }) => {
        if (schemaData) {
          setSchemaList(schemaData);
          const {
            goodsName,
            outerGoodsId,
            goodsType,
            marketPrice,
            customerNum,
            secondHand,
            twoPiecesDiscount,
            categoryList,
            carouselGallery,
            detailGallery,
            isRefundable,
            isFolt,
            parentSpecId,
            parentSpecName,
            properties,
            rolloutSkuList,
            skuNameCutOff,
          } = data.data;

          categoryForm.setFieldValue(
            'categoryList',
            categoryList?.map((item) => ({
              value: item.categoryId,
              label: item.categoryName,
            })),
          );

          const carouselGalleryList = (carouselGallery ?? []).map((item) =>
            echoUploadImg(item),
          );

          const detailGalleryList = (detailGallery ?? []).map((item) =>
            echoUploadImg(item),
          );

          const promise: string[] = [];

          if (isRefundable) {
            promise.push('isRefundable');
          }

          if (isFolt) {
            promise.push('isFolt');
          }

          const newProperties = formatInitialProperty(
            properties ?? [],
            schemaData.goodsPropertiesRule.properties,
          );

          const specList = rolloutSkuList?.map((item) => ({
            id: item.id,
            label: skuNameCutOff
              ? interceptByCharacterCount(item.name, 22)
              : item.name,
            img: item.skuImg ? [echoUploadImg(item.skuImg)] : undefined,
          }));

          const newRolloutSkuList = rolloutSkuList?.map((sku) => {
            const { id, price, extPrice, quantity } = sku;
            const weightObj = Number(sku?.weight)
              ? { weight: Number(sku?.weight) }
              : {};
            return {
              id,
              price,
              extPrice,
              quantity,
              ...weightObj,
            };
          });

          form.setFieldsValue({
            goodsName,
            outerGoodsId,
            goodsType,
            marketPrice,
            customerNum,
            secondHand,
            twoPiecesDiscount,
            specInfo: {
              value: parentSpecId,
              label: parentSpecName,
            },
            carouselGallery: carouselGalleryList,
            detailGallery: detailGalleryList,
            promise,
            property: newProperties,
            specList,
            rolloutSkuList: newRolloutSkuList,
          });
        }
      });
    }
  }, [categoryForm, data, form, runAsyncSchema]);

  const { goodsServiceConfig } = useMemo(() => {
    return {
      goodsServiceConfig: getGoodsServiceConfig(schemaList?.goodsServiceRule),
    };
  }, [schemaList]);

  /**
   * 处理分类变化场景
   */
  const handleCategoryValueChange = async (categoryLeafId: string) => {
    const { success, data } = await runAsyncSchema(categoryLeafId);

    const { property, promise, specInfo, ...restValues } =
      form.getFieldsValue();

    if (success && data) {
      setSchemaList(data);

      form.resetFields();

      const { value: goodsServiceValue } = getGoodsServiceConfig(
        data.goodsServiceRule,
      );

      form.setFieldsValue({
        ...restValues,
        promise: goodsServiceValue,
        property: getOuterCategoryAttributes(
          goodsInfo ?? {},
          data.goodsPropertiesRule.properties,
        ),
      });
    }
  };

  /**
   * 平台类目映射:如果有已建立的映射关系，在首次维护铺货资料时映射类目
   */
  usePlatformCategory(
    PlatformTypeEnum.拼多多,
    platformInfo?.categoryId,
    isInitialLoading,
    data?.exist,
    categoryForm,
    handleCategoryValueChange,
  );

  const { mutate, isMutating: isSaveLoading } = useMutation(
    platformRolloutGoodsDataSave,
  );

  const handleOk = (isRollout = false) => {
    Promise.all([categoryForm.validateFields(), form.validateFields()])
      .then(async ([{ categoryList }, values]) => {
        const {
          carouselGallery: carouselGalleryList,
          detailGallery: detailGalleryList,
          promise,
          property,
          specInfo,
          specList,
          rolloutSkuList,
          ...restValues
        } = values;

        const isExistOriginalSku = rolloutSkuList?.some((item: any) =>
          originalSkuIds.includes(item.id),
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

        const carouselGallery = (carouselGalleryList ?? [])
          .filter((item: UploadFile) => item.status === UploadStatus.Done)
          .map((item: UploadFile) => item.url);

        const detailGallery = (detailGalleryList ?? [])
          .filter((item: UploadFile) => item.status === UploadStatus.Done)
          .map((item: UploadFile) => item.url);

        const isRefundable = promise?.includes('isRefundable') || false;

        const isFolt = promise?.includes('isFolt') || false;

        const properties = formatSubmitProperty(
          property ?? {},
          schemaList?.goodsPropertiesRule.properties,
        );

        const skuList = rolloutSkuList?.map((item: any) => {
          const targetSpec = specList?.find((spec: any) => spec.id === item.id);

          return {
            id: item.id,
            name: targetSpec?.label,
            price: item.price,
            extPrice: item.extPrice,
            quantity: item.quantity,
            skuImg: targetSpec?.img?.[0]?.url,
            weight: item.weight,
          };
        });

        const params = {
          ...restValues,
          platformDistributionSpuId: platformInfo?.id,
          platformDistributionSpuNo: platformInfo?.distributionSpuCode,
          categoryLeafId,
          categoryList: newCategoryList,
          carouselGallery,
          detailGallery,
          isRefundable,
          isFolt,
          parentSpecId: specInfo?.value,
          parentSpecName: specInfo?.label,
          properties,
          rolloutSkuList: skuList.map((sku) => {
            if (sku?.weight) {
              return {
                ...sku,
                weight: !isNil(sku?.weight)
                  ? round(Number(sku?.weight), 3)
                  : undefined,
              };
            }
            return sku;
          }),
        };

        const { success } = await mutate({
          platformType: PlatformTypeEnum.拼多多,
          platformDistributionSpuId: platformInfo?.id,
          platformCategoryId: categoryLeafId,
          dataValue: JSON.stringify(params),
        });

        if (success) {
          msgSuccess('保存成功');
          // 保存类目列表
          saveToLocalStorage(newCategoryList);
          if (isRollout) {
            // 铺货
            platformRolloutRef.current?.begin({
              targetIds: [platformInfo?.id],
              platform: PlatformTypeEnum.拼多多,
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

  const valuesChangeRef = useRef<number | null>(null);

  const { onAutoCorrectImages } = useAutoCorrectImages(
    form,
    PlatformTypeEnum.拼多多,
  );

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
            getFieldCheckInfo(
              form,
              categoryForm,
              schemaList?.goodsPropertiesRule.properties,
            ),
          );
          updateFormValueToLatest();
        });
      });
    }, 500);
  }, [
    categoryForm,
    form,
    onAutoCorrectImages,
    schemaList?.goodsPropertiesRule.properties,
  ]);

  useFieldChange(form, ['specList'], handleValuesChange);
  useFieldChange(form, ['rolloutSkuList'], handleValuesChange);

  useEffect(() => {
    if (!isInitialLoading) {
      handleValuesChange();
    }
  }, [isInitialLoading, handleValuesChange]);

  useUpdateOnSchemaLoad(data, schemaList);

  const handleGoodsNameBlur = () => {
    const goodsName = form.getFieldValue('goodsName');

    if (lastGoodsNameRef.current === goodsName) {
      return;
    }

    lastGoodsNameRef.current = goodsName;
    if (goodsName && !categoryLeafId) {
      runRecommend(goodsName);
    }
  };

  const handleApplySuccess = (
    categoryList: Array<{ value: string; label: string }>,
  ) => {
    handleValuesChange();

    const categoryLeafId = categoryList?.at(-1)?.value;

    if (categoryLeafId) {
      handleCategoryValueChange(categoryLeafId);
    }
  };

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
                    id="pddFormCategory"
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
                                  platformType={PlatformTypeEnum.拼多多}
                                />
                              ),
                            },
                            renderFormItem: () => (
                              <CategoriesWithRecommend
                                categories={categories}
                                setCategories={setCategories}
                                platformType={PlatformTypeEnum.拼多多}
                                onValueChange={handleCategoryValueChange}
                                recommendLoading={recommendLoading}
                                recommendData={recommendList}
                                onApplySuccess={handleApplySuccess}
                              />
                            ),
                          },
                        ]}
                      />
                    </FormGroupWrapWrapper>
                  </Form>
                  <Form
                    id="pddFormBaseInfo"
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
                                name: 'goodsName',
                                required: true,
                                rules: [
                                  () => ({
                                    validator(_, value) {
                                      const len = getSpecialCounts(value || '');

                                      if (!len) {
                                        return Promise.reject(
                                          new Error('商品标题必填'),
                                        );
                                      }

                                      if (len > 60) {
                                        return Promise.reject(
                                          new Error(
                                            '商品标题最多填写30个汉字（60个字符）',
                                          ),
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
                                maxLength: 60,
                                isExceed: false,
                                onBlur: handleGoodsNameBlur,
                              },
                            },
                            {
                              type: 'input',
                              formItemProps: {
                                label: '商品编码',
                                name: 'outerGoodsId',
                                rules: [
                                  () => ({
                                    validator(_, value) {
                                      const len = getSpecialCounts(value || '');

                                      if (len > 100) {
                                        return Promise.reject(
                                          new Error(
                                            '商品编码最多填写50个汉字（100个字符）',
                                          ),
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
                          ]}
                        />
                      </FormGroupWrapWrapper>
                      <FormGroupWrapWrapper
                        id={ModuleConfig.类目属性}
                        title="类目属性"
                      >
                        <CategoryAttributes
                          data={schemaList?.goodsPropertiesRule.properties}
                        />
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
                                label: '商品轮播图',
                                name: 'carouselGallery',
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
                                      图片要求：宽高比1:1或3:4，且宽高均不低于480px，格式JPG/JPEG/PNG，大小3M以内，拖拽可排序
                                    </Typography.Text>
                                    <Typography.Text className="text-description">
                                      2.
                                      支持批量上传图片，最多上传50张图片，其中前10张会作为商品主图展示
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
                                  maxSize: 3,
                                  whRatio: ['1:1', '3: 4'],
                                  minImageSize: {
                                    width: 480,
                                    height: 480,
                                  },
                                },
                                extraTagInfo: {
                                  maxCount: 10,
                                  title: '主图',
                                },
                                topAreaRender: (
                                  <ReferenceCommonPlatformImage
                                    type="mainImages"
                                    form={form}
                                    updateFields="carouselGallery"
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
                                label: '商品详情图',
                                name: 'detailGallery',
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
                                      图片要求：宽度在480~1200px之间，高度在0~1500px之间，格式JPG/JPEG/PNG，大小3M以内，拖拽可排序
                                    </Typography.Text>
                                    <Typography.Text className="text-description">
                                      2. 支持批量上传图片，最多上传50张图片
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
                                  minImageSize: {
                                    width: 480,
                                  },
                                  maxImageSize: {
                                    width: 1200,
                                    height: 1500,
                                  },
                                },
                                topAreaRender: (
                                  <ReferenceCommonPlatformImage
                                    type="detailImages"
                                    form={form}
                                    updateFields="detailGallery"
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
                        id={ModuleConfig.价格库存}
                        title="价格库存"
                      >
                        <PriceAndStock
                          categoryLeafId={categoryLeafId}
                          schemaList={schemaList}
                        />
                      </FormGroupWrapWrapper>
                      <FormGroupWrapWrapper
                        id={ModuleConfig.服务与承诺}
                        title="服务与承诺"
                      >
                        <ConfigForm
                          proportion={1}
                          list={[
                            {
                              type: 'radio',
                              formItemProps: {
                                label: '商品类型',
                                name: 'goodsType',
                                initialValue: 1,
                                required: true,
                              },
                              fieldProps: {
                                options: [
                                  {
                                    value: 1,
                                    label: '普通商品',
                                  },
                                ],
                              },
                            },
                            {
                              type: 'radio',
                              formItemProps: {
                                label: '是否二手',
                                name: 'secondHand',
                                initialValue: false,
                                required: true,
                              },
                              fieldProps: {
                                options: [
                                  {
                                    value: false,
                                    label: '非二手',
                                  },
                                  {
                                    value: true,
                                    label: '二手',
                                  },
                                ],
                              },
                            },
                            {
                              type: 'checkboxGroup',
                              formItemProps: {
                                label: '承诺',
                                name: 'promise',
                                required: true,
                              },
                              fieldProps: {
                                children: (
                                  <Flex vertical>
                                    {goodsServiceConfig.options.map((item) => (
                                      <Flex key={item.value}>
                                        <Checkbox
                                          className="leading-8"
                                          value={item.value}
                                          disabled={item.required}
                                        >
                                          {item.label}
                                        </Checkbox>
                                      </Flex>
                                    ))}
                                  </Flex>
                                ),
                              },
                            },
                            {
                              formItemProps: {
                                label: '拼单要求',
                                name: 'customerNum',
                                required: true,
                                initialValue: 2,
                              },
                              renderFormItem: () => <OrderSetting />,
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
