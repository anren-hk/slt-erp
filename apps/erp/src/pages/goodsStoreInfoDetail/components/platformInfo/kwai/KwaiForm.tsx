import {
  Button,
  ConfigForm,
  Flex,
  Form,
  getSpecialCounts,
  imageValidatorRules,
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
  platformCategoryAttributes,
  platformRolloutGoodsDataSave,
  platformRolloutShopInfo,
  type KwaiGetItemCategoryConfigResponse,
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
  formatInitialProperty,
  formatSubmitProperty,
  getFieldCheckInfo,
  getOuterCategoryAttributes,
  getRefundRuleList,
  moduleConfig,
  ModuleConfig,
} from './utils';
import { CategoryAttributes } from './CategoryAttributes';
import { PriceAndStock } from './PriceAndStock';
import { kwaiUrlConfig } from '../constants';
import { PurchaseLimitSetting } from './PurchaseLimitSetting';
import { PlatformSelectPackages } from '../PlatformSelectPackages';
import { net } from '@slt/net';
import { useRequest } from 'ahooks';
import { PlatformGoodsCategories } from '../PlatformGoodsCategories';
import { getDefaultValueBySku } from '../utils';
import { UploadStatus } from '@slt/upload-core';
import type { AddItemPropValue } from './type';
import { isNil } from 'lodash-es';
import { FormGroupWrapWrapper } from '../FormGroupWrapWrapper';
import { useFieldChange } from '../useFieldChange';
import RecentlyUsedCategory from '../../RecentlyUsedCategory';
import useRecentlyUsedCategories from '../../useRecentlyUsedCategories';
import { usePlatformCategory } from '../usePlatformCategory';
import { useUpdateOnSchemaLoad } from '../useUpdateOnSchemaLoad';
import { ReferenceCommonPlatformImage } from '../ReferenceCommonPlatformImage';
import { useAutoCorrectImages } from '@/hooks/bizHooks';

const LABEL_WIDTH = 100;

export const KwaiForm = () => {
  const [schemaList, setSchemaList] = useState<
    KwaiGetItemCategoryConfigResponse | undefined
  >();

  const { saveToLocalStorage, categories, setCategories } =
    useRecentlyUsedCategories({
      platformType: PlatformTypeEnum.快手,
    });

  const { updateFormValueToLatest, closeActiveTab } = useActions();

  const [categoryForm] = Form.useForm<any>();
  const [form] = Form.useForm<any>();

  const categoryList = Form.useWatch('categoryList', categoryForm);

  const categoryLeafId = categoryList?.at(-1)?.value;

  const refundRuleOptions = useMemo(
    () => getRefundRuleList(schemaList?.categoryConfig.refundRuleList),
    [schemaList],
  );

  const servicePromiseOptions = useMemo(() => {
    const brokenRefund = schemaList?.categoryConfig?.brokenRefund;

    if (!brokenRefund || brokenRefund === '0') {
      return [];
    }

    return [
      {
        value: 'brokenRefund',
        label: '破损包退',
        disabled: brokenRefund === '2',
      },
    ];
  }, [schemaList]);

  /**
   * 获取平台 schema
   */
  const { loading: isSchemaListLoading, runAsync: runAsyncSchema } = useRequest(
    (cid: string) =>
      net.fetch(
        platformCategoryAttributes<KwaiGetItemCategoryConfigResponse>({
          platformType: PlatformTypeEnum.快手,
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
      platformType: PlatformTypeEnum.快手,
      platformDistributionSpuId: platformInfo?.id,
    }),
  );

  /**
   * 新增时，自动映射商品标题
   */
  useEffect(() => {
    if (!data?.exist && platformInfo) {
      const {
        distributionSku = [],
        distributionSpuName,
        distributionMaterials,
      } = platformInfo;

      const goodsName = data?.data.titleCutOff
        ? interceptExceedFormatter(distributionSpuName, 60)
        : distributionSpuName;

      const mainImage = distributionMaterials
        ?.filter(
          (item: any) => item.materialType === DataImageNumberType.MainImage,
        )
        ?.map((item: any) => echoUploadImg(item.url));

      const detailImage = distributionMaterials
        ?.filter(
          (item: any) => item.materialType === DataImageNumberType.DetailImage,
        )
        ?.map((item: any) => echoUploadImg(item.url));

      const specList: any[] = [];
      const rolloutSkuList: any[] = [];

      distributionSku.forEach((item: any) => {
        const { stock, price } = getDefaultValueBySku(item, data?.data);

        specList.push({
          id: item.id,
          label: data?.data?.skuNameCutOff
            ? interceptExceedFormatter(item.distributionSkuName, 60)
            : item.distributionSkuName,
          img: item.imageUrl ? [echoUploadImg(item.imageUrl)] : undefined,
        });

        rolloutSkuList.push({
          id: item.id,
          quantity: stock,
          price,
        });
      });

      form.setFieldsValue({
        title: goodsName,
        imageUrls: mainImage,
        detailImageUrls: detailImage,
        specList,
        rolloutSkuList,
        skuMarketPrice: goodsInfo?.price,
      });
    }
  }, [form, data, platformInfo, goodsInfo]);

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
            title,
            categoryList,
            shortTitle,
            itemRemark,
            payWay,
            imageUrls,
            detailImageUrls,
            sellingPoint,
            refundRule,
            brokenRefund,
            purchaseLimit,
            limitCount,
            skuPropAddPic,
            skuPropName,
            skuMarketPrice,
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

          const imageUrlsList = (imageUrls ?? []).map((item: string) =>
            echoUploadImg(item),
          );

          const detailImageUrlsList = (detailImageUrls ?? []).map(
            (item: string) => echoUploadImg(item),
          );

          const servicePromise: string[] = [];

          if (brokenRefund) {
            servicePromise.push('brokenRefund');
          }

          const newProperties = formatInitialProperty(
            (properties ?? []) as AddItemPropValue[],
            schemaData.propConfigs,
          );

          const specList = rolloutSkuList?.map((item) => ({
            id: item.id,
            label: skuNameCutOff
              ? interceptExceedFormatter(item.name, 60)
              : item.name,
            img:
              skuPropAddPic && item.skuImg
                ? [echoUploadImg(item.skuImg)]
                : undefined,
          }));

          const newRolloutSkuList = rolloutSkuList?.map((sku) => {
            const { id, price, quantity } = sku;

            return {
              id,
              price,
              quantity,
            };
          });

          form.setFieldsValue({
            title,
            shortTitle,
            itemRemark,
            payWay,
            imageUrls: imageUrlsList,
            detailImageUrls: detailImageUrlsList,
            sellingPoint,
            refundRule: isNil(refundRule) ? undefined : Number(refundRule),
            skuPropAddPic,
            specList,
            purchaseLimit,
            skuPropName,
            limitCount,
            servicePromise,
            skuMarketPrice,
            properties: newProperties,
            rolloutSkuList: newRolloutSkuList,
          });
        }
      });
    }
  }, [categoryForm, data, form, runAsyncSchema]);

  /**
   * 处理分类变化场景
   */
  const handleCategoryValueChange = async (categoryLeafId: string) => {
    const { success, data } = await runAsyncSchema(categoryLeafId);

    const { properties, servicePromise, refundRule, ...restValues } =
      form.getFieldsValue();

    if (success && data) {
      setSchemaList(data);

      const brokenRefund = data?.categoryConfig?.brokenRefund;

      form.resetFields();

      if (brokenRefund === '2') {
        // 必选
        form.setFieldValue('servicePromise', ['brokenRefund']);
      }

      form.setFieldsValue({
        ...restValues,
        properties: await getOuterCategoryAttributes(
          goodsInfo ?? {},
          data.propConfigs,
          categoryLeafId,
        ),
      });
    }
  };

  /**
   * 平台类目映射:如果有已建立的映射关系，在首次维护铺货资料时映射类目
   */
  usePlatformCategory(
    PlatformTypeEnum.快手,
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
          imageUrls: imageUrlsList,
          detailImageUrls: detailImageUrlsList,
          specList,
          rolloutSkuList,
          servicePromise,
          properties,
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

        const imageUrls = (imageUrlsList ?? [])
          .filter((item: UploadFile) => item.status === UploadStatus.Done)
          .map((item: UploadFile) => item.url);

        const detailImageUrls = (detailImageUrlsList ?? [])
          .filter((item: UploadFile) => item.status === UploadStatus.Done)
          .map((item: UploadFile) => item.url);

        const newProperties = formatSubmitProperty(
          properties,
          schemaList?.propConfigs,
        );

        const skuList = rolloutSkuList?.map((item: any) => {
          const targetSpec = specList?.find((spec: any) => spec.id === item.id);

          return {
            id: item.id,
            name: targetSpec?.label,
            price: item.price,
            quantity: item.quantity,
            skuImg: values.skuPropAddPic
              ? targetSpec?.img?.[0]?.url
              : undefined,
          };
        });

        const params = {
          ...restValues,
          platformDistributionSpuId: platformInfo?.id,
          platformDistributionSpuNo: platformInfo?.distributionSpuCode,
          categoryLeafId,
          categoryList: newCategoryList,
          imageUrls,
          detailImageUrls,
          properties: newProperties,
          rolloutSkuList: skuList,
        };

        const { success } = await mutate({
          platformType: PlatformTypeEnum.快手,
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
              platform: PlatformTypeEnum.快手,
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
    PlatformTypeEnum.快手,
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
            getFieldCheckInfo(form, categoryForm, schemaList?.propConfigs),
          );
          updateFormValueToLatest();
        });
      });
    }, 500);
  }, [categoryForm, form, onAutoCorrectImages, schemaList?.propConfigs]);

  useFieldChange(form, ['specList'], handleValuesChange);
  useFieldChange(form, ['rolloutSkuList'], handleValuesChange);

  useEffect(() => {
    if (!isInitialLoading) {
      handleValuesChange();
    }
  }, [isInitialLoading, handleValuesChange]);

  useUpdateOnSchemaLoad(data, schemaList);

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
                    id="kwaiFormCategory"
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
                                  platformType={PlatformTypeEnum.快手}
                                />
                              ),
                            },
                            renderFormItem: () => (
                              <PlatformGoodsCategories
                                categories={categories}
                                setCategories={setCategories}
                                platformType={PlatformTypeEnum.快手}
                                onValueChange={handleCategoryValueChange}
                              />
                            ),
                          },
                        ]}
                      />
                    </FormGroupWrapWrapper>
                  </Form>
                  <Form
                    id="1744964405937"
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
                                      }

                                      if (len < 12) {
                                        return Promise.reject(
                                          new Error(
                                            '商品标题必须大于等于12个字符（6个汉字）',
                                          ),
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
                                extra: (
                                  <>
                                    需包含：品牌、商品名、基本属性（材质/功能/特征）或规格参数（型号/颜色/尺寸/规格/用途）等信息。
                                    <br />
                                    需清晰表达商品售卖规格/件数，勿填写虚假夸大、广告极限词等违禁词汇。
                                    <Typography.Link
                                      href={kwaiUrlConfig.forbiddenWords}
                                      target="_blank"
                                    >
                                      查看快手电商违禁词典
                                    </Typography.Link>
                                  </>
                                ),
                              },
                              fieldProps: {
                                showCount: true,
                                maxLength: 60,
                                isExceed: false,
                              },
                            },
                            {
                              type: 'specialCountsInput',
                              formItemProps: {
                                label: '商品短标题',
                                name: 'shortTitle',
                                rules: [
                                  () => ({
                                    validator(_, value) {
                                      const len = getSpecialCounts(value || '');

                                      if (!len) {
                                        return Promise.resolve();
                                      }

                                      if (len < 4) {
                                        return Promise.reject(
                                          new Error(
                                            '商品短标题最少填写2个汉字（4个字符）',
                                          ),
                                        );
                                      }

                                      if (len > 20) {
                                        return Promise.reject(
                                          new Error(
                                            '商品短标题最多填写10个汉字（20个字符）',
                                          ),
                                        );
                                      }

                                      return Promise.resolve();
                                    },
                                  }),
                                ],
                                wrapperCol: { span: 12 },
                                extra: (
                                  <>
                                    建议简单明了地描述商品是什么，突出商品利益点。请勿填写货号、编码类信息。
                                    <br />
                                    短标题为简化后的标题，优质短标题在直播间、营销投放等场景，更能吸引消费者。
                                  </>
                                ),
                              },
                              fieldProps: {
                                showCount: true,
                                maxLength: 20,
                                isExceed: false,
                              },
                            },
                            {
                              type: 'specialCountsInput',
                              formItemProps: {
                                label: '商品备注',
                                name: 'itemRemark',
                                rules: [
                                  () => ({
                                    validator(_, value) {
                                      const len = getSpecialCounts(value || '');

                                      if (!len) {
                                        return Promise.resolve();
                                      }

                                      if (len > 20) {
                                        return Promise.reject(
                                          new Error(
                                            '商品备注最多填写10个汉字（20个字符）',
                                          ),
                                        );
                                      }

                                      return Promise.resolve();
                                    },
                                  }),
                                ],
                                wrapperCol: { span: 12 },
                                extra:
                                  '商品备注方便您直播上车时快速搜索到对应商品，仅商家可见。',
                              },
                              fieldProps: {
                                showCount: true,
                                maxLength: 20,
                              },
                            },
                            {
                              type: 'radio',
                              formItemProps: {
                                label: '支付方式',
                                name: 'payWay',
                                initialValue: 2,
                              },
                              fieldProps: {
                                options: [
                                  {
                                    label: '在线支付',
                                    value: 2,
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
                        <CategoryAttributes
                          categoryId={categoryLeafId}
                          data={schemaList?.propConfigs}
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
                                label: '商品主图',
                                name: 'imageUrls',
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
                                      图片要求：宽高比1:1，格式JPG/JPEG/PNG，大小2M以内，拖拽可排序
                                    </Typography.Text>
                                    <Typography.Text className="text-description">
                                      2.
                                      第一张必须为高清正面商品图。商品主体需清晰完整、并与实物保持一致，勿对商品遮挡、过度处理。勿包含其他平台水印、评价、地址等信息
                                    </Typography.Text>
                                    <Typography.Text className="text-description">
                                      3.
                                      支持批量上传图片，最多上传50张图片，其中前9张会作为商品主图展示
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
                                  maxSize: 2,
                                  whRatio: ['1:1'],
                                },
                                extraTagInfo: {
                                  maxCount: 9,
                                  title: '主图',
                                },
                                topAreaRender: (
                                  <ReferenceCommonPlatformImage
                                    type="mainImages"
                                    form={form}
                                    updateFields="imageUrls"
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
                                name: 'detailImageUrls',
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
                                      图片要求：单张图片尺寸建议小于2000*2000px，格式JPG/JPEG/PNG，大小2M以内，拖拽可排序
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
                                  maxSize: 2,
                                },
                                topAreaRender: (
                                  <ReferenceCommonPlatformImage
                                    type="detailImages"
                                    form={form}
                                    updateFields="detailImageUrls"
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
                              type: 'specialCountsInput',
                              formItemProps: {
                                label: '商品卖点',
                                name: 'sellingPoint',
                                rules: [
                                  () => ({
                                    validator(_, value) {
                                      const len = getSpecialCounts(value || '');

                                      if (!len) {
                                        return Promise.resolve();
                                      }

                                      if (len < 8) {
                                        return Promise.reject(
                                          new Error(
                                            '商品卖点最少填写4个汉字（8个字符）',
                                          ),
                                        );
                                      }

                                      if (len > 24) {
                                        return Promise.reject(
                                          new Error(
                                            '商品卖点最多填写12个汉字（24个字符）',
                                          ),
                                        );
                                      }

                                      return Promise.resolve();
                                    },
                                  }),
                                ],
                                wrapperCol: { span: 12 },
                                extra: (
                                  <>
                                    请避免与标题完全一致。勿填写货号、编码类信息。勿填写虚假夸大、广告极限词等违禁词汇。
                                    <br />
                                    卖点为产品的特色亮点，会在直播间、店铺页、买家首页等场景展示，含卖点的商品会获得公域流量扶持，提高商品转化。
                                  </>
                                ),
                              },
                              fieldProps: {
                                showCount: true,
                                maxLength: 24,
                              },
                            },
                          ]}
                        />
                      </FormGroupWrapWrapper>
                      <FormGroupWrapWrapper
                        id={ModuleConfig.价格库存}
                        title="价格库存"
                      >
                        <PriceAndStock />
                      </FormGroupWrapWrapper>
                      <FormGroupWrapWrapper
                        id={ModuleConfig.服务与售后}
                        title="服务与售后"
                      >
                        <ConfigForm
                          proportion={1}
                          list={[
                            {
                              type: 'select',
                              formItemProps: {
                                label: '退货规则',
                                name: 'refundRule',
                                wrapperCol: { span: 12 },
                                rules: [
                                  { required: true, message: '请选择退货规则' },
                                ],
                                extra: (
                                  <>
                                    退货规则会在商品详情页展示，请按照各类目要求选择合适的退货规则。
                                    <Typography.Link
                                      href={
                                        kwaiUrlConfig.sevenDayNoReasonReturnRule
                                      }
                                      target="_blank"
                                    >
                                      查看7天无理由退货规则
                                    </Typography.Link>
                                  </>
                                ),
                              },
                              fieldProps: {
                                options: refundRuleOptions,
                              },
                            },
                            {
                              type: 'checkboxGroup',
                              formItemProps: {
                                label: '服务承诺',
                                name: 'servicePromise',
                                extra:
                                  '以上权益如商家应当履行服务但未履行的，平台有权从商家保证金或货款中扣划相应退款和赔付金额，赔付给消费者。',
                              },
                              fieldProps: {
                                options: servicePromiseOptions,
                              },
                            },
                            {
                              type: 'switch',
                              formItemProps: {
                                label: '商品限购',
                                name: 'purchaseLimit',
                                extra: (
                                  <>
                                    关闭商品限购开关后，买家将没有购买数量的限制，但该商品存在被恶意下单的风险
                                    <br />
                                    您可以修改每人每天购买该商品的上限，数量设置最高为1,000,000件。也可以设置订单维度限购，数量设置最高为1,000,000件
                                  </>
                                ),
                              },
                            },
                            {
                              formItemProps: {
                                label: ' ',
                              },
                              itemUpdateConfig: {
                                showCondition: [
                                  {
                                    fieldKey: 'purchaseLimit',
                                    fieldValue: [true],
                                  },
                                ],
                              },
                              renderFormItem: () => <PurchaseLimitSetting />,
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
