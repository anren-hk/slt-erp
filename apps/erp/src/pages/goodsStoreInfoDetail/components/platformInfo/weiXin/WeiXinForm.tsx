import {
  Button,
  ConfigForm,
  Flex,
  Form,
  FROM_ITEM_ERROR_PLACEHOLDER,
  imageValidatorRules,
  inputNumberProps,
  interceptByCharacterCount,
  interceptExceedFormatter,
  MAX_AUTO_CORRECT_IMAGE_SIZE,
  msgError,
  msgSuccess,
  Spin,
  Typography,
  VerticalSplitPane,
  type ModalRef,
  type UploadFile,
} from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  bossBooksQueryById,
  platformCategoryAttributes,
  platformRolloutGoodsDataSave,
  platformRolloutShopInfo,
  type WeiXinSchemaDTO,
} from '@slt/services';
import {
  DataImageNumberType,
  DataImageType,
  echoUploadImg,
  PlatformTypeEnum,
} from '@slt/utils';
import { useGoodsStoreInfoContext } from '../../../context';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PlatformInfoContextProvider } from '../../platformInfoContext';
import { useActions } from '@/store/system';
import { FieldCheckInfo } from '../FieldCheckInfo';
import {
  escapeRegExp,
  getFieldCheckInfo,
  getOuterCategoryAttributes,
  periodTypeOptions,
  ModuleConfig,
  productQuaId,
  formatSubmitProperty,
  formatInitialProperty,
  moduleConfig,
} from './utils';
import { CategoryAttributes } from './CategoryAttributes';
import { PriceAndStock } from './PriceAndStock';
import { PlatformGoodsCategories } from '../PlatformGoodsCategories';
import { weiXinSpecialChars, weiXinUrlConfig } from '../constants';
import { PurchaseLimitSetting } from './PurchaseLimitSetting';
import { PlatformSelectPackages } from '../PlatformSelectPackages';
import { useRequest } from 'ahooks';
import { net } from '@slt/net';
import { getDefaultValueBySku } from '../utils';
import { UploadStatus } from '@slt/upload-core';
import { FormGroupWrapWrapper } from '../FormGroupWrapWrapper';
import { useFieldChange } from '../useFieldChange';
import RecentlyUsedCategory from '../../RecentlyUsedCategory';
import useRecentlyUsedCategories from '../../useRecentlyUsedCategories';
import { usePlatformCategory } from '../usePlatformCategory';
import { useUpdateOnSchemaLoad } from '../useUpdateOnSchemaLoad';
import { ReferenceCommonPlatformImage } from '../ReferenceCommonPlatformImage';
import { useAutoCorrectImages } from '@/hooks/bizHooks';

const LABEL_WIDTH = 100;

export const WeiXinForm = () => {
  const [schemaList, setSchemaList] = useState<WeiXinSchemaDTO | undefined>();
  const { updateFormValueToLatest, closeActiveTab } = useActions();

  const { saveToLocalStorage, categories, setCategories } =
    useRecentlyUsedCategories({
      platformType: PlatformTypeEnum.视频号小店,
    });

  const [categoryForm] = Form.useForm<any>();
  const [form] = Form.useForm<any>();

  const periodType = Form.useWatch('periodType', form);
  const periodTypeDesc = useMemo(() => {
    return periodTypeOptions.find((item) => item.value === periodType)
      ?.description;
  }, [periodType]);

  /**
   * 获取平台 schema
   */
  const { loading: isSchemaListLoading, runAsync: runAsyncSchema } = useRequest(
    (cid: string) =>
      net.fetch(
        platformCategoryAttributes<WeiXinSchemaDTO>({
          platformType: PlatformTypeEnum.视频号小店,
          categoryId: cid,
        }),
      ),
    {
      manual: true,
    },
  );

  /**
   * 获取标品信息
   */
  const { loading: isBookInfoLoading, runAsync: runAsyncBookInfo } = useRequest(
    (bookId: string) => net.fetch(bossBooksQueryById({ id: bookId })),
    {
      manual: true,
    },
  );

  const { platformInfo, goodsInfo, platformRolloutRef } =
    useGoodsStoreInfoContext();

  const disabledSevenDayReturn = useMemo(() => {
    return schemaList?.attr.sevenDayReturn ?? false;
  }, [schemaList]);

  const originalSkuIds = useMemo(() => {
    return platformInfo?.distributionSku?.map((item: any) => item.id) ?? [];
  }, [platformInfo]);

  const { data, isLoading: isInitialLoading } = useQuery(
    platformRolloutShopInfo({
      platformType: PlatformTypeEnum.视频号小店,
      platformDistributionSpuId: platformInfo?.id,
    }),
  );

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

      const title = data?.data.titleCutOff
        ? distributionSpuName?.slice(0, 60)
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
            ? interceptByCharacterCount(item.distributionSkuName, 40)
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
        title,
        spuCode: distributionSpuCode,
        headImgList: mainImage,
        descInfoImgList: detailImage,
        aftersaleDescNew: data?.data?.aftersaleDesc,
        specList,
        rolloutSkuList,
      });

      if (goodsInfo?.booksId) {
        runAsyncBookInfo(goodsInfo?.booksId).then(({ success, data }) => {
          if (success && data) {
            const copyrightImage =
              data.booksMaterialList
                ?.filter(
                  (item: any) => item.urlType === DataImageType.CopyrightImage,
                )
                .map((item: any) => echoUploadImg(item.url)) ?? [];

            if (copyrightImage.length) {
              form.setFieldsValue({
                productQuaList: copyrightImage,
              });
            }
          }
        });
      }
    }
  }, [form, data, platformInfo, goodsInfo, runAsyncBookInfo]);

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
            attributeList,
            categoryList,
            aftersaleDescNew,
            descInfoDesc,
            headImgList: headImgs,
            descInfoImgList: descInfoImgs,
            limitedBuyNum: limitedBuyNumValue,
            productQuaInfos,
            rolloutSkuList,
            periodType: periodTypeValue,
            sevenDayReturn,
            skuAttrKey,
            spuCode,
            subTitle,
            title,
            weight,
            skuNameCutOff,
          } = data.data;

          categoryForm.setFieldValue(
            'categoryList',
            categoryList?.map((item) => ({
              value: item.categoryId,
              label: item.categoryName,
            })),
          );

          const headImgList = (headImgs ?? []).map((item: string) =>
            echoUploadImg(item),
          );

          const descInfoImgList = (descInfoImgs ?? []).map((item: string) =>
            echoUploadImg(item),
          );

          const productQuaList = (productQuaInfos?.[0].quaUrl ?? []).map(
            (item: string) => echoUploadImg(item),
          );

          let purchaseLimit = false;
          let periodType: number | undefined = undefined;
          let limitedBuyNum: number | undefined = undefined;

          if (periodTypeValue !== 0) {
            // 非无限制
            purchaseLimit = true;
            periodType = periodTypeValue;
            limitedBuyNum = limitedBuyNumValue;
          }

          const specList = rolloutSkuList?.map((item) => ({
            id: item.id,
            label: skuNameCutOff
              ? interceptByCharacterCount(item.name, 40)
              : item.name,
            img: item.skuImg ? [echoUploadImg(item.skuImg)] : undefined,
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
            spuCode,
            subTitle,
            skuAttrKey,
            aftersaleDescNew,
            descInfoDesc,
            sevenDayReturn,
            headImgList,
            descInfoImgList,
            purchaseLimit,
            periodType,
            weight,
            limitedBuyNum,
            productQuaList,
            properties: formatInitialProperty(
              attributeList ?? [],
              schemaData?.attr.productAttrList,
            ),
            specList,
            rolloutSkuList: newRolloutSkuList,
          });
        }
      });
    }
  }, [categoryForm, data, form, runAsyncSchema]);

  // 用于手动调起分类选择弹窗
  const categoryModalRef = useRef<ModalRef>(null);

  /**
   * 处理分类变化场景
   */
  const handleCategoryValueChange = async (categoryLeafId: string) => {
    const { success, data } = await runAsyncSchema(categoryLeafId);

    const { properties, skuAttrKey, sevenDayReturn, ...restValues } =
      form.getFieldsValue();

    if (success && data) {
      setSchemaList(data);

      const {
        productAttrList,
        saleAttrList,
        sevenDayReturn: sevenDayReturnConfig,
      } = data.attr;

      form.setFieldsValue({
        ...restValues,
        skuAttrKey: saleAttrList[0]?.name,
        properties: getOuterCategoryAttributes(
          goodsInfo ?? {},
          productAttrList,
        ),
        sevenDayReturn: sevenDayReturnConfig ? 1 : undefined,
      });
    }
  };

  /**
   * 平台类目映射:如果有已建立的映射关系，在首次维护铺货资料时映射类目
   */
  usePlatformCategory(
    PlatformTypeEnum.视频号小店,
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
          headImgList,
          descInfoImgList,
          productQuaList,
          purchaseLimit,
          periodType: periodTypeValue,
          limitedBuyNum: limitedBuyNumValue,
          properties,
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

        const headImgs = (headImgList ?? [])
          .filter((item: UploadFile) => item.status === UploadStatus.Done)
          .map((item: UploadFile) => item.url);

        const descInfoImgs = (descInfoImgList ?? [])
          .filter((item: UploadFile) => item.status === UploadStatus.Done)
          .map((item: UploadFile) => item.url);

        const quaUrl = (productQuaList ?? [])
          .filter((item: UploadFile) => item.status === UploadStatus.Done)
          .map((item: UploadFile) => item.url);

        // 无限制
        let periodType = 0;

        let limitedBuyNum: number | undefined = undefined;

        if (purchaseLimit) {
          periodType = periodTypeValue;
          limitedBuyNum = limitedBuyNumValue;
        }

        const skuList = rolloutSkuList?.map((item: any) => {
          const targetSpec = specList?.find((spec: any) => spec.id === item.id);

          return {
            id: item.id,
            name: targetSpec?.label,
            price: item.price,
            quantity: item.quantity,
            skuImg: targetSpec?.img?.[0]?.url,
          };
        });

        const params = {
          ...restValues,
          platformDistributionSpuId: platformInfo?.id,
          platformDistributionSpuNo: platformInfo?.distributionSpuCode,
          categoryLeafId,
          categoryList: newCategoryList,
          headImgList: headImgs,
          descInfoImgList: descInfoImgs,
          productQuaInfos: {
            quaId: productQuaId,
            quaUrl,
          },
          periodType,
          limitedBuyNum,
          attributeList: formatSubmitProperty(
            properties,
            schemaList?.attr.productAttrList,
          ),
          rolloutSkuList: skuList,
        };

        const { success } = await mutate({
          platformType: PlatformTypeEnum.视频号小店,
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
              platform: PlatformTypeEnum.视频号小店,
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
    PlatformTypeEnum.视频号小店,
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
              schemaList?.attr.productAttrList,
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
    schemaList?.attr.productAttrList,
  ]);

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
                    id="1744874585292"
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
                                  platformType={PlatformTypeEnum.视频号小店}
                                />
                              ),
                            },
                            renderFormItem: () => (
                              <PlatformGoodsCategories
                                categories={categories}
                                setCategories={setCategories}
                                modalRef={categoryModalRef}
                                platformType={PlatformTypeEnum.视频号小店}
                                onValueChange={handleCategoryValueChange}
                              />
                            ),
                          },
                        ]}
                      />
                    </FormGroupWrapWrapper>
                  </Form>
                  <Form
                    id="1744964415937"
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
                                    validator(_, value) {
                                      const len = value?.length || 0;

                                      if (!len) {
                                        return Promise.reject(
                                          new Error('请输入商品标题'),
                                        );
                                      }

                                      const isValidCharacter =
                                        /^(?:.*[\dA-Za-z\u4e00-\u9fa5]){5}/.test(
                                          value,
                                        );

                                      if (!isValidCharacter) {
                                        return Promise.reject(
                                          new Error(
                                            '标题信息过少，请至少输入5个有效字数（含中文、英文、数字）',
                                          ),
                                        );
                                      }

                                      // 是否纯 数字/字母
                                      const isPureLettersAndDigits =
                                        /^[a-zA-Z0-9]+$/.test(value);

                                      const regex = new RegExp(
                                        `^[a-zA-Z0-9\\u4e00-\\u9fff${escapeRegExp(weiXinSpecialChars)}]*$`,
                                      );

                                      if (
                                        isPureLettersAndDigits ||
                                        !regex.test(value)
                                      ) {
                                        return Promise.reject(
                                          new Error(
                                            '商品标题不得仅为数字、字母、字符，不得包含emoji等非法字符',
                                          ),
                                        );
                                      }

                                      if (len > 60) {
                                        return Promise.reject(
                                          new Error('商品标题最多填写60个字'),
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
                                  max: 60,
                                },
                              },
                            },
                            {
                              type: 'input',
                              formItemProps: {
                                label: '商品编码',
                                name: 'spuCode',
                                rules: [
                                  () => ({
                                    validator(_, value) {
                                      const len = value?.length || 0;

                                      if (len > 50) {
                                        return Promise.reject(
                                          new Error('商品编码最多填写50个字'),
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
                            {
                              type: 'input',
                              formItemProps: {
                                label: '商品描述',
                                name: 'subTitle',
                                rules: [
                                  () => ({
                                    validator(_, value) {
                                      const len = value?.length || 0;

                                      if (len > 18) {
                                        return Promise.reject(
                                          new Error('商品描述最多填写18个字'),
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
                                  max: 18,
                                },
                              },
                            },
                            {
                              type: 'inputNumber',
                              formItemProps: {
                                label: '商品重量',
                                name: 'weight',
                                wrapperCol: { span: 12 },
                                extra:
                                  '如果铺货的时候使用了【按照物流重量计费】的运费模板，则需要填写商品及其物流包装的总体重量，否则会导致铺货失败',
                              },
                              fieldProps: {
                                ...inputNumberProps.weight,
                                style: { width: '200px' },
                                min: 0.001,
                                max: 999.999,
                                addonAfter: (
                                  <Typography.Text type="secondary">
                                    kg
                                  </Typography.Text>
                                ),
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
                          data={schemaList?.attr.productAttrList}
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
                                label: '商品图片',
                                name: 'headImgList',
                                required: true,
                                rules: [
                                  {
                                    validator: (_: any, list: any[]) => {
                                      if (!list?.length) {
                                        return Promise.reject('请上传图片');
                                      }

                                      if (
                                        list?.some(
                                          (item) =>
                                            item?.checkedInfo?.result === false,
                                        )
                                      ) {
                                        return Promise.reject(
                                          new Error(
                                            FROM_ITEM_ERROR_PLACEHOLDER,
                                          ),
                                        );
                                      }

                                      if (list.length < 3) {
                                        return Promise.reject(
                                          '至少上传3张图片',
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
                                      图片要求：建议宽高比1:1，格式JPG/JPEG/PNG，大小10M以内，拖拽可排序
                                    </Typography.Text>
                                    <Typography.Text className="text-description">
                                      2.
                                      支持批量上传图片，至少上传3个素材，最多上传50张图片，其中前9张会作为商品主图展示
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
                                  maxSize: 10,
                                },
                                extraTagInfo: {
                                  maxCount: 9,
                                  title: '主图',
                                },
                                topAreaRender: (
                                  <ReferenceCommonPlatformImage
                                    type="mainImages"
                                    form={form}
                                    updateFields="headImgList"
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
                                name: 'descInfoImgList',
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
                                      图片要求：格式JPG/JPEG/PNG，大小10M以内，拖拽可排序
                                    </Typography.Text>
                                    <Typography.Text className="text-description">
                                      2.
                                      支持批量上传图片，最多上传50张图片，其中前20张会作为商品详情图展示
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
                                  maxSize: 10,
                                },
                                topAreaRender: (
                                  <ReferenceCommonPlatformImage
                                    type="detailImages"
                                    form={form}
                                    updateFields="descInfoImgList"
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
                              type: 'textarea',
                              formItemProps: {
                                label: '商品详细介绍',
                                name: 'descInfoDesc',
                                wrapperCol: { span: 12 },
                              },
                              fieldProps: {
                                showCount: true,
                                maxLength: 2000,
                                rows: 3,
                                style: { resize: 'none' },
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
                        id={ModuleConfig.更多设置}
                        title="更多设置"
                      >
                        <ConfigForm
                          proportion={1}
                          list={[
                            {
                              type: 'select',
                              formItemProps: {
                                label: '无理由退货',
                                name: 'sevenDayReturn',
                                extra: (
                                  <>
                                    满足条件时，消费者可申请“7天无理由”进行退换货。
                                    <Typography.Link
                                      href={
                                        weiXinUrlConfig.sevenDayNoReasonReturnRule
                                      }
                                      target="_blank"
                                    >
                                      规则详情
                                    </Typography.Link>
                                  </>
                                ),
                                wrapperCol: { span: 12 },
                              },
                              fieldProps: {
                                disabled: disabledSevenDayReturn,
                                options: [
                                  {
                                    value: 0,
                                    label: '不支持七天无理由',
                                  },
                                  {
                                    value: 1,
                                    label: '支持七天无理由',
                                  },
                                ],
                              },
                            },
                            {
                              type: 'textarea',
                              formItemProps: {
                                label: '售后说明',
                                name: 'aftersaleDescNew',
                                wrapperCol: { span: 12 },
                              },
                              fieldProps: {
                                rows: 3,
                                showCount: true,
                                maxLength: 200,
                                style: { resize: 'none' },
                              },
                            },
                            {
                              type: 'mediaUpload',
                              formItemProps: {
                                label: '图书版权页',
                                name: 'productQuaList',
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
                                      需有出版社名称以及ISBN/CN刊号，图书名称需与标题/图片中图书名称一致，包含多个书号(ISBN)的图书组合套装需要提供每本书的版权页。
                                    </Typography.Text>
                                    <Typography.Text className="text-description">
                                      2.
                                      图片要求：格式JPG/JPEG/PNG，大小10M以内，拖拽可排序
                                    </Typography.Text>
                                    <Typography.Text className="text-description">
                                      3.
                                      支持批量上传图片，至少上传1张，最多上传10张图片
                                    </Typography.Text>
                                  </Flex>
                                ),
                              },
                              fieldProps: {
                                canCrop: true,
                                maxCount: 10,
                                maxSingleSize: MAX_AUTO_CORRECT_IMAGE_SIZE,
                                checkAfterUpload: true,
                                customUploadType: {
                                  'image/png': ['.png'],
                                  'image/jpeg': ['.jpg', '.jpeg'],
                                },
                                checkRules: {
                                  acceptSuffix: ['.png', '.jpg', '.jpeg'],
                                  maxSize: 10,
                                },
                                extraElementRender: (props: any) => (
                                  <PlatformSelectPackages
                                    {...props}
                                    accept={['.png', '.jpg', '.jpeg']}
                                  />
                                ),
                              },
                            },
                            {
                              type: 'switch',
                              formItemProps: {
                                label: '购买限制',
                                name: 'purchaseLimit',
                              },
                            },
                            {
                              formItemProps: {
                                label: ' ',
                                extra: `${periodTypeDesc}若修改限购周期，将重置用户限购数量。`,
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
          {isSchemaListLoading || isBookInfoLoading ? (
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
