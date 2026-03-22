import {
  Button,
  ConfigForm,
  Flex,
  Form,
  FROM_ITEM_ERROR_PLACEHOLDER,
  getSpecialCounts,
  imageValidatorAllMaxSizeRules,
  imageValidatorRules,
  inputNumberProps,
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
  xhsRolloutInvokeCategoryMatch,
  type XiaoHongShuPropertyDTO,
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
  moduleConfig,
  ModuleConfig,
} from './utils';
import { CategoriesWithRecommend } from '../CategoriesWithRecommend';
import { CategoryAttributes } from './CategoryAttributes';
import { PriceAndStock } from './PriceAndStock';
import { PlatformSelectPackages } from '../PlatformSelectPackages';
import { useRequest } from 'ahooks';
import { net } from '@slt/net';
import { xiaoHongShuUrlConfig } from '../constants';
import { useCategoryProperty } from '../useCategoryProperty';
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

export const XiaoHongShuForm = () => {
  const [schemaList, setSchemaList] = useState<
    XiaoHongShuPropertyDTO[] | undefined
  >();
  const [recommendList, setRecommendList] = useState<
    Array<{ value: string; label: string }>[]
  >([]);

  const { saveToLocalStorage, categories, setCategories } =
    useRecentlyUsedCategories({
      platformType: PlatformTypeEnum.小红书,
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
        platformCategoryAttributes<{ attributeV3s: XiaoHongShuPropertyDTO[] }>({
          platformType: PlatformTypeEnum.小红书,
          categoryId: cid,
        }),
      ),
    {
      manual: true,
    },
  );

  const propertyIds = useMemo(() => {
    // 1 单选；2 多选；0 文本
    return (
      schemaList
        ?.filter((item) => [1, 2].includes(item.inputType))
        .map((item) => item.id) ?? []
    );
  }, [schemaList]);

  const { pending: propertyLoading, data: propertyValMap } =
    useCategoryProperty<{
      attributeValueV3s: { valueId: string; valueName: string }[];
    }>(PlatformTypeEnum.小红书, categoryLeafId, propertyIds);

  const { platformInfo, goodsInfo, platformRolloutRef } =
    useGoodsStoreInfoContext();

  /**
   * 类目属性的 options 是异步请求，请求完后才进行slt图书与其匹配，需要区分是否是手动选择分类
   * 编辑时，就不需要这一步了
   */
  const isResetAttributesRef = useRef(false);

  const originalSkuIds = useMemo(() => {
    return platformInfo?.distributionSku?.map((item: any) => item.id) ?? [];
  }, [platformInfo]);

  const { data, isLoading: isInitialLoading } = useQuery(
    platformRolloutShopInfo({
      platformType: PlatformTypeEnum.小红书,
      platformDistributionSpuId: platformInfo?.id,
    }),
  );

  const {
    loading: recommendLoading,
    data: recommendData,
    runAsync: runRecommend,
  } = useRequest(
    (goodsName: string) =>
      net.fetch(xhsRolloutInvokeCategoryMatch({ name: goodsName })),
    {
      manual: true,
    },
  );

  useEffect(() => {
    const value =
      recommendData?.data?.recommendCategories?.map((item) => {
        return item.categoryPathList.map((item) => ({
          value: item.id,
          label: item.name,
        }));
      }) ?? [];

    setRecommendList(value);
  }, [recommendData]);

  /**
   * 新增时，自动映射商品标题
   */
  useEffect(() => {
    if (data?.exist === false && platformInfo) {
      const {
        distributionSku = [],
        isbn,
        distributionSpuCode,
        distributionSpuName,
        distributionMaterials,
      } = platformInfo;

      const name = data?.data.titleCutOff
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
          barcode: isbn,
          extPrice: goodsInfo?.price,
        });
      });

      form.setFieldsValue({
        name,
        articleNo: distributionSpuCode,
        images: mainImage,
        imageDescriptions: detailImage,
        specList,
        rolloutSkuList,
      });

      lastGoodsNameRef.current = name;
      runRecommend(name);
    }
  }, [form, data, platformInfo, goodsInfo, runRecommend]);

  /**
   * 编辑时数据回显逻辑
   */
  useEffect(() => {
    if (data?.exist && data.data) {
      const {
        name,
        articleNo,
        description,
        freeReturn,
        shippingGrossWeight,
        categoryList,
        images,
        transparentImage,
        imageDescriptions,
        variant,
        attributes,
        rolloutSkuList,
        skuNameCutOff,
      } = data.data;

      const categoryId = categoryList?.at(-1)?.categoryId || '';

      runAsyncSchema(categoryId).then(({ data }) => {
        if (data?.attributeV3s) {
          setSchemaList(data.attributeV3s);
        }
      });

      categoryForm.setFieldValue(
        'categoryList',
        categoryList?.map((item) => ({
          value: item.categoryId,
          label: item.categoryName,
        })),
      );

      const imagesList = (images ?? []).map((item) => echoUploadImg(item));

      const transparentImageList = transparentImage
        ? [echoUploadImg(transparentImage)]
        : [];

      const imageDescriptionsList = (imageDescriptions ?? []).map((item) =>
        echoUploadImg(item),
      );

      const newAttributes = formatInitialProperty(attributes ?? []);

      const specList = rolloutSkuList?.map((item) => ({
        id: item.id,
        label: skuNameCutOff
          ? interceptExceedFormatter(item.name, 60)
          : item.name,
        img: item.skuImg ? [echoUploadImg(item.skuImg)] : undefined,
      }));

      const newRolloutSkuList = rolloutSkuList?.map((sku) => {
        const { id, price, extPrice, quantity, barcode } = sku;

        return {
          id,
          price,
          extPrice,
          quantity,
          barcode,
        };
      });

      form.setFieldsValue({
        name,
        articleNo,
        description,
        freeReturn,
        specInfo: {
          value: variant?.id,
          label: variant?.name,
        },
        images: imagesList,
        shippingGrossWeight,
        transparentImage: transparentImageList,
        imageDescriptions: imageDescriptionsList,
        attributes: newAttributes,
        specList,
        rolloutSkuList: newRolloutSkuList,
      });
    }
  }, [categoryForm, data, form, runAsyncSchema]);

  /**
   * 处理分类变化场景
   */
  const handleCategoryValueChange = async (categoryLeafId: string) => {
    const { success, data } = await runAsyncSchema(categoryLeafId);

    const { attributes, specInfo, ...restValues } = form.getFieldsValue();

    if (success && data) {
      isResetAttributesRef.current = true;

      setSchemaList(data.attributeV3s);

      form.resetFields();

      form.setFieldsValue({
        ...restValues,
      });
    }
  };

  /**
   * 平台类目映射:如果有已建立的映射关系，在首次维护铺货资料时映射类目
   */
  usePlatformCategory(
    PlatformTypeEnum.小红书,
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
          images: imagesList,
          transparentImage: transparentImageList,
          imageDescriptions: imageDescriptionsList,
          attributes,
          specInfo,
          specList,
          rolloutSkuList,
          ...restValues
        } = values;

        const isExistOriginalSku = rolloutSkuList.some((item: any) =>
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

        const images = (imagesList ?? [])
          .filter((item: UploadFile) => item.status === UploadStatus.Done)
          .map((item: UploadFile) => item.url);

        const transparentImage = (transparentImageList ?? [])
          .filter((item: UploadFile) => item.status === UploadStatus.Done)
          .map((item: UploadFile) => item.url)[0];

        const imageDescriptions = (imageDescriptionsList ?? [])
          .filter((item: UploadFile) => item.status === UploadStatus.Done)
          .map((item: UploadFile) => item.url);

        const newAttributes = formatSubmitProperty(attributes, schemaList);

        const skuList = rolloutSkuList?.map((item: any) => {
          const targetSpec = specList?.find((spec: any) => spec.id === item.id);

          return {
            id: item.id,
            name: targetSpec?.label,
            price: item.price,
            extPrice: item.extPrice,
            quantity: item.quantity,
            barcode: item.barcode,
            skuImg: targetSpec?.img?.[0]?.url,
          };
        });

        const params = {
          ...restValues,
          platformDistributionSpuId: platformInfo?.id,
          platformDistributionSpuNo: platformInfo?.distributionSpuCode,
          categoryLeafId,
          categoryList: newCategoryList,
          images,
          transparentImage,
          imageDescriptions,
          variant: {
            id: specInfo.value,
            name: specInfo.label,
          },
          attributes: newAttributes,
          rolloutSkuList: skuList,
        };

        const { success } = await mutate({
          platformType: PlatformTypeEnum.小红书,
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
              platform: PlatformTypeEnum.小红书,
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
    PlatformTypeEnum.小红书,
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
          setFieldErrorList(getFieldCheckInfo(form, categoryForm, schemaList));
          updateFormValueToLatest();
        });
      });
    }, 500);
  }, [categoryForm, form, onAutoCorrectImages, schemaList]);

  useFieldChange(form, ['specList'], handleValuesChange);
  useFieldChange(form, ['rolloutSkuList'], handleValuesChange);

  useEffect(() => {
    if (!isInitialLoading) {
      handleValuesChange();
    }
  }, [isInitialLoading, handleValuesChange]);

  /**
   * 手动选择分类时，需要重置类目属性到goodsInfo映射的数据
   */
  useEffect(() => {
    if (
      isResetAttributesRef.current &&
      !propertyLoading &&
      goodsInfo &&
      schemaList &&
      propertyValMap
    ) {
      isResetAttributesRef.current = false;

      form.setFieldsValue({
        attributes: getOuterCategoryAttributes(
          goodsInfo,
          schemaList,
          propertyValMap,
        ),
      });

      handleValuesChange();
    }
  }, [
    form,
    goodsInfo,
    propertyValMap,
    schemaList,
    propertyLoading,
    handleValuesChange,
  ]);

  const handleNameBlur = () => {
    const name = form.getFieldValue('name');

    if (lastGoodsNameRef.current === name) {
      return;
    }

    lastGoodsNameRef.current = name;
    if (name && !categoryLeafId) {
      runRecommend(name);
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
                    id="1744874585092"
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
                                  platformType={PlatformTypeEnum.小红书}
                                />
                              ),
                            },
                            renderFormItem: () => (
                              <CategoriesWithRecommend
                                categories={categories}
                                setCategories={setCategories}
                                platformType={PlatformTypeEnum.小红书}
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
                    id="1744874591611"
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
                                name: 'name',
                                required: true,
                                rules: [
                                  () => ({
                                    validator(_, value) {
                                      const len = getSpecialCounts(value || '');

                                      if (!len) {
                                        return Promise.reject(
                                          new Error('请输入商品标题'),
                                        );
                                      } else if (len < 16) {
                                        return Promise.reject(
                                          new Error(
                                            '商品标题至少填写8个汉字（16个字符）',
                                          ),
                                        );
                                      } else if (len > 60) {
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
                                    商品标题必须包含产品名称，不得包含品牌名、诱导词及与商品无关的信息，查看
                                    <Typography.Link
                                      href={xiaoHongShuUrlConfig.goodsTitleRule}
                                      target="_blank"
                                    >
                                      商品标题完整规则
                                    </Typography.Link>
                                  </>
                                ),
                              },
                              fieldProps: {
                                showCount: true,
                                maxLength: 60,
                                isExceed: false,
                                onBlur: handleNameBlur,
                              },
                            },
                            {
                              type: 'specialCountsInput',
                              formItemProps: {
                                label: '货号',
                                name: 'articleNo',
                                rules: [
                                  () => ({
                                    validator(_, value) {
                                      const len = getSpecialCounts(value || '');

                                      if (len > 60) {
                                        return Promise.reject(
                                          new Error(
                                            '货号最多填写30个汉字（60个字符）',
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
                              },
                            },
                            {
                              type: 'inputNumber',
                              formItemProps: {
                                label: '商品重量',
                                name: 'shippingGrossWeight',
                                wrapperCol: { span: 12 },
                                extra:
                                  '如果铺货的时候使用了【按照物流重量计费】的运费模板，则需要填写商品及其物流包装的总体重量，否则会导致铺货失败',
                              },
                              fieldProps: {
                                ...inputNumberProps.weight,
                                style: { width: '200px' },
                                min: 0,
                                max: 999999.999,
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
                          data={schemaList}
                          attributeMap={propertyValMap ?? {}}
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
                                label: '主图',
                                name: 'images',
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
                                      图片要求：宽高比1:1（像素800*800以上）或3:4（像素750*1000以上），格式JPG/JPEG/PNG，大小3M以内，拖拽可排序
                                    </Typography.Text>
                                    <Typography.Text className="text-description">
                                      2. 建议商品首图使用无白边图
                                    </Typography.Text>
                                    <Typography.Text className="text-description">
                                      3.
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
                                  whRatio: ['1:1', '3:4'],
                                  ratioSpecificLimits: {
                                    '1:1': {
                                      minImageSize: { width: 800, height: 800 },
                                    },
                                    '3:4': {
                                      minImageSize: {
                                        width: 750,
                                        height: 1000,
                                      },
                                    },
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
                                    updateFields="images"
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
                                label: '透明素材图',
                                name: 'transparentImage',
                                rules: [...(imageValidatorRules ?? [])],
                                extra: (
                                  <Flex vertical>
                                    <Typography.Text className="text-description">
                                      1.
                                      图片要求：不超过1张图片，仅支持格式png，尺寸比1:1，像素800*800px以上，大小3M以内的图片
                                    </Typography.Text>
                                  </Flex>
                                ),
                              },
                              fieldProps: {
                                canCrop: true,
                                multiple: false,
                                maxSingleSize: MAX_AUTO_CORRECT_IMAGE_SIZE,
                                customUploadType: {
                                  'image/png': ['.png'],
                                },
                                checkAfterUpload: true,
                                checkRules: {
                                  acceptSuffix: ['.png'],
                                  maxSize: 3,
                                  whRatio: ['1:1'],
                                  minImageSize: {
                                    width: 800,
                                    height: 800,
                                  },
                                },
                                extraElementRender: (props: any) => (
                                  <PlatformSelectPackages
                                    {...props}
                                    accept={['.png']}
                                    checkboxMode="single"
                                  />
                                ),
                              },
                            },
                            {
                              type: 'mediaUpload',
                              formItemProps: {
                                label: '详情页图片',
                                name: 'imageDescriptions',
                                required: true,
                                rules: [
                                  {
                                    validator: (_, list) => {
                                      if (!list?.length) {
                                        return Promise.reject(
                                          new Error('请上传图片'),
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

                                      return imageValidatorAllMaxSizeRules(
                                        { maxH: 50000 },
                                        list,
                                      );
                                    },
                                  },
                                ],
                                extra: (
                                  <Flex vertical>
                                    <Typography.Text className="text-description">
                                      1.
                                      图文描述所有图片高度总和不得超过50000px，图片格式支持JPG/JPEG/PNG，大小3M以内的图片；可拖拽排序
                                    </Typography.Text>
                                  </Flex>
                                ),
                              },
                              fieldProps: {
                                canCrop: true,
                                maxCount: 99,
                                maxSingleSize: MAX_AUTO_CORRECT_IMAGE_SIZE,
                                checkAfterUpload: true,
                                customUploadType: {
                                  'image/png': ['.png'],
                                  'image/jpeg': ['.jpg', '.jpeg'],
                                },
                                checkRules: {
                                  acceptSuffix: ['.png', '.jpg', '.jpeg'],
                                  maxSize: 3,
                                },
                                topAreaRender: (
                                  <ReferenceCommonPlatformImage
                                    type="detailImages"
                                    form={form}
                                    updateFields="imageDescriptions"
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
                                label: '详情页描述',
                                name: 'description',
                                wrapperCol: { span: 12 },
                              },
                              fieldProps: {
                                showCount: true,
                                maxLength: 500,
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
                        <PriceAndStock categoryLeafId={categoryLeafId} />
                      </FormGroupWrapWrapper>
                      <FormGroupWrapWrapper
                        id={ModuleConfig.服务信息}
                        title="服务信息"
                      >
                        <ConfigForm
                          proportion={1}
                          list={[
                            {
                              type: 'radio',
                              formItemProps: {
                                label: '支持7天无理由退货',
                                name: 'freeReturn',
                                initialValue: 1,
                                rules: [
                                  {
                                    required: true,
                                    message: '请选择是否支持7天无理由退货',
                                  },
                                ],
                                labelCol: { flex: '120px' },
                              },
                              fieldProps: {
                                disabled: true,
                                options: [
                                  {
                                    value: 1,
                                    label: '支持',
                                  },
                                  {
                                    value: 2,
                                    label: '不支持',
                                  },
                                ],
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
          {isSchemaListLoading || propertyLoading ? (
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
