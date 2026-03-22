import {
  Button,
  ConfigForm,
  Flex,
  Form,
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
  platformRolloutGoodsDataSave,
  platformRolloutShopInfo,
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
import { getFieldCheckInfo, moduleConfig, ModuleConfig } from './utils';
import { PriceAndStock } from './PriceAndStock';
import { PlatformSelectPackages } from '../PlatformSelectPackages';
import { formatDesc, formatImageToHtml, getDefaultValueBySku } from '../utils';
import { UploadStatus } from '@slt/upload-core';
import { FormGroupWrapWrapper } from '../FormGroupWrapWrapper';
import { useFieldChange } from '../useFieldChange';
import { isNil, round } from 'lodash-es';
import { ReferenceCommonPlatformImage } from '../ReferenceCommonPlatformImage';
import { useAutoCorrectImages } from '@/hooks/bizHooks';

const LABEL_WIDTH = 100;

export const YouZanForm = () => {
  const { closeActiveTab, updateFormValueToLatest } = useActions();

  const [form] = Form.useForm<any>();

  const { platformInfo, goodsInfo, platformRolloutRef } =
    useGoodsStoreInfoContext();

  const originalSkuIds = useMemo(() => {
    return platformInfo?.distributionSku?.map((item: any) => item.id) ?? [];
  }, [platformInfo]);

  const { data, isLoading: isInitialLoading } = useQuery(
    platformRolloutShopInfo({
      platformType: PlatformTypeEnum.有赞,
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
        distributionSpuCode,
        distributionSpuName,
        distributionMaterials,
      } = platformInfo;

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
          weight: item?.weight,
        });
      });

      form.setFieldsValue({
        title: distributionSpuName,
        itemNo: distributionSpuCode,
        images: mainImage,
        descImages: detailImage,
        specList,
        rolloutSkuList,
        origin: goodsInfo?.price,
      });
    }
  }, [form, data, platformInfo, goodsInfo]);

  /**
   * 编辑时数据回显逻辑
   */
  useEffect(() => {
    if (data?.exist && data.data) {
      const {
        title,
        itemNo,
        sellPoint,
        summary,
        images,
        desc,
        skuPropName,
        skuPropAddPic,
        skuPictureDisplayConfig,
        price,
        origin,
        hideStock,
        joinLevelDiscount,
        rolloutSkuList,
        skuNameCutOff,
      } = data.data;

      const imagesList = (images ?? []).map((item) => echoUploadImg(item));

      const descImagesList = formatDesc(desc).map((item) =>
        echoUploadImg(item),
      );

      const specList = rolloutSkuList?.map((item) => ({
        id: item.id,
        label: skuNameCutOff
          ? interceptByCharacterCount(item.name, 40)
          : item.name,
        img:
          skuPropAddPic && item.skuImg
            ? [echoUploadImg(item.skuImg)]
            : undefined,
      }));

      const newRolloutSkuList = rolloutSkuList?.map((sku) => {
        const { id, price, quantity } = sku;
        const weightObj = sku?.weight ? { weight: Number(sku?.weight) } : {};
        return {
          id,
          price,
          quantity,
          ...weightObj,
        };
      });

      form.setFieldsValue({
        title,
        itemNo,
        sellPoint,
        summary,
        skuPropName,
        skuPropAddPic,
        skuPictureDisplayConfig,
        price,
        origin,
        hideStock: Boolean(hideStock),
        joinLevelDiscount,
        images: imagesList,
        descImages: descImagesList,
        specList,
        rolloutSkuList: newRolloutSkuList,
      });
    }
  }, [data, form]);

  const { mutate, isMutating: isSaveLoading } = useMutation(
    platformRolloutGoodsDataSave,
  );

  const handleOk = (isRollout = false) => {
    form
      .validateFields()
      .then(async (values) => {
        const {
          images: imageList,
          descImages,
          specList,
          rolloutSkuList,
          hideStock,
          ...restValues
        } = values;

        const isExistOriginalSku = rolloutSkuList?.some((item: any) =>
          originalSkuIds.includes(item.id),
        );

        if (!isExistOriginalSku) {
          msgError('【销售规格-书链通规格】至少添加1个当前平台资料下的规格');
          return;
        }

        const images = (imageList ?? [])
          .filter((item: UploadFile) => item.status === UploadStatus.Done)
          .map((item: UploadFile) => item.url);

        const desc = formatImageToHtml(descImages as UploadFile[]);

        const skuList = rolloutSkuList?.map((item: any) => {
          const targetSpec = specList?.find((spec: any) => spec.id === item.id);

          return {
            id: item.id,
            name: targetSpec?.label,
            price: item.price,
            weight: item.weight,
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
          images,
          desc,
          hideStock: hideStock ? 1 : 0,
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
          platformType: PlatformTypeEnum.有赞,
          platformDistributionSpuId: platformInfo?.id,
          platformCategoryId: '0',
          dataValue: JSON.stringify(params),
        });

        if (success) {
          msgSuccess('保存成功');

          if (isRollout) {
            // 铺货
            platformRolloutRef.current?.begin({
              targetIds: [platformInfo?.id],
              platform: PlatformTypeEnum.有赞,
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
    PlatformTypeEnum.有赞,
  );

  const handleValuesChange = useCallback(() => {
    if (valuesChangeRef.current) {
      clearTimeout(valuesChangeRef.current);
    }

    valuesChangeRef.current = setTimeout(() => {
      valuesChangeRef.current = null;

      form.validateFields().finally(() => {
        onAutoCorrectImages();

        setFieldErrorList(getFieldCheckInfo(form));
        updateFormValueToLatest();
      });
    }, 500);
  }, [form, onAutoCorrectImages]);

  useFieldChange(form, ['specList'], handleValuesChange);
  useFieldChange(form, ['rolloutSkuList'], handleValuesChange);

  useEffect(() => {
    if (!isInitialLoading) {
      handleValuesChange();
    }
  }, [isInitialLoading, handleValuesChange]);

  useEffect(() => {
    setTimeout(() => {
      updateFormValueToLatest();
    }, 0);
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
                    id="1744874591211"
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
                                label: '商品名称',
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
                                      } else if (len > 100) {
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
                                label: '商品编码',
                                name: 'itemNo',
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
                                label: '商品卖点',
                                name: 'sellPoint',
                                rules: [
                                  () => ({
                                    validator(_, value) {
                                      const len = value?.length || 0;

                                      if (len > 80) {
                                        return Promise.reject(
                                          new Error('商品卖点最多填写80个字'),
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
                                  max: 80,
                                },
                              },
                            },
                            {
                              type: 'input',
                              formItemProps: {
                                label: '分享描述',
                                name: 'summary',
                                rules: [
                                  () => ({
                                    validator(_, value) {
                                      const len = value?.length || 0;

                                      if (len > 100) {
                                        return Promise.reject(
                                          new Error('分享描述最多填写100个字'),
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
                                      图片要求：格式JPG/PNG，大小5M以内，拖拽可排序
                                    </Typography.Text>
                                    <Typography.Text className="text-description">
                                      2.
                                      支持批量上传图片，最多上传50张图片，其中前15张会作为商品主图展示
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
                                  'image/jpeg': ['.jpg'],
                                },
                                checkRules: {
                                  acceptSuffix: ['.png', '.jpg'],
                                  maxSize: 5,
                                },
                                extraTagInfo: {
                                  maxCount: 15,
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
                                    accept={['.png', '.jpg']}
                                  />
                                ),
                              },
                            },
                            {
                              type: 'mediaUpload',
                              formItemProps: {
                                label: '商品详情',
                                name: 'descImages',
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
                                      图片要求：格式JPG/PNG，大小5M以内，拖拽可排序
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
                                  'image/jpeg': ['.jpg'],
                                },
                                checkAfterUpload: true,
                                checkRules: {
                                  acceptSuffix: ['.png', '.jpg'],
                                  maxSize: 5,
                                },
                                topAreaRender: (
                                  <ReferenceCommonPlatformImage
                                    type="detailImages"
                                    form={form}
                                    updateFields="descImages"
                                    classname="leading-8"
                                  />
                                ),
                                extraElementRender: (props: any) => (
                                  <PlatformSelectPackages
                                    {...props}
                                    accept={['.png', '.jpg']}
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
                        <PriceAndStock />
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
        </PlatformInfoContextProvider>
      ) : (
        <Spin className="flex h-full w-full items-center justify-center" />
      )}
    </Flex>
  );
};
