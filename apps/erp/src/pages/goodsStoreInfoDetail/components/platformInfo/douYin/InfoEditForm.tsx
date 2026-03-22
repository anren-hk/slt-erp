import {
  ConfigForm,
  Flex,
  Form,
  FROM_ITEM_ERROR_PLACEHOLDER,
  getSpecialCounts,
  imageValidatorRules,
  MAX_AUTO_CORRECT_IMAGE_SIZE,
  Tag,
  Typography,
  VerticalSplitPane,
  type NewFormInstance,
} from '@slt/base-ui';
import { GoodsTitleExtra } from './GoodsTitleExtra';
import { AfterSaleService } from './AfterSaleService';
import { CategoryAttributes } from './CategoryAttributes';
import { PriceAndStock } from './PriceAndStock';
import { GoodsCategoryDisplay } from '../GoodsCategoryDisplay';
import { type DdRolloutInvokeProductCatPropertyDTO } from '@slt/services';
import {
  getFieldCheckInfo,
  getShowStandardGoodsTag,
  moduleConfig,
  ModuleConfig,
} from './utils';
import { FieldCheckInfo } from '../FieldCheckInfo';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { PlatformSelectPackages } from '../PlatformSelectPackages';
import { FormGroupWrapWrapper } from '../FormGroupWrapWrapper';
import { useFieldChange } from '../useFieldChange';

import { PlatformTypeEnum } from '@slt/utils';

import RecentlyUsedCategory from '../../RecentlyUsedCategory';
import { ReferenceCommonPlatformImage } from '../ReferenceCommonPlatformImage';
import { useAutoCorrectImages } from '@/hooks/bizHooks';
import { useActions } from '@/store/system';

const LABEL_WIDTH = 100;

interface Props {
  categoryAttributes?: DdRolloutInvokeProductCatPropertyDTO[];
  form: NewFormInstance<any>;
  onBack?: (isRecentlyUsedCategory?: boolean) => void;
  categories?: { categoryName: string; categoryId: string }[][];
  setCategories?: (
    categories: { categoryName: string; categoryId: string }[][],
  ) => void;
}

export type DouYinInfoEditFormRef = {
  getRecentlyUsedCategory: () => { value: string; label: string }[];
};

export const InfoEditForm = forwardRef<DouYinInfoEditFormRef, Props>(
  (props: Props, ref) => {
    const { form, categoryAttributes, onBack, categories, setCategories } =
      props;
    const { updateFormValueToLatest } = useActions();
    const categoryList = Form.useWatch('categoryList', form);
    const categoryId = categoryList?.at(-1)?.value;

    const recentlyCategoryList = useRef<{ value: string; label: string }[]>([]);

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
      PlatformTypeEnum.抖音,
    );

    const handleValuesChange = useCallback(() => {
      if (valuesChangeRef.current) {
        clearTimeout(valuesChangeRef.current);
      }

      valuesChangeRef.current = setTimeout(() => {
        valuesChangeRef.current = null;

        form.validateFields().finally(() => {
          onAutoCorrectImages();
          setFieldErrorList(getFieldCheckInfo(form, categoryAttributes));
          updateFormValueToLatest();
        });
      }, 500);
    }, [form, onAutoCorrectImages, categoryAttributes]);

    useFieldChange(form, ['specList'], handleValuesChange);
    useFieldChange(form, ['rolloutSkuList'], handleValuesChange);

    useEffect(() => {
      handleValuesChange();
    }, [handleValuesChange]);

    useImperativeHandle(ref, () => ({
      getRecentlyUsedCategory: () => recentlyCategoryList.current,
    }));

    return (
      <Flex className="h-full w-full bg-fill-tertiary pt-xs">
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
            <Flex flex={1} className="ml-[6px] h-full w-full overflow-y-auto">
              <Form
                id="1736423237572"
                form={form}
                autoFocusField
                labelCol={{ flex: `${LABEL_WIDTH}px` }}
                className="w-full"
                onValuesChange={handleValuesChange}
              >
                <Flex vertical gap={8}>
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
                                  recentlyCategoryList.current = category?.map(
                                    (item) => ({
                                      value: item.categoryId,
                                      label: item.categoryName,
                                    }),
                                  );
                                  onBack?.(true);
                                }}
                                platformType={PlatformTypeEnum.抖音}
                              />
                            ),
                          },
                          renderFormItem: () => (
                            <GoodsCategoryDisplay
                              extra={(value) =>
                                getShowStandardGoodsTag(
                                  value?.at(0)?.value || '',
                                ) ? (
                                  <Tag color="red">标品</Tag>
                                ) : null
                              }
                              onClickEdit={onBack}
                            />
                          ),
                        },
                      ]}
                    />
                  </FormGroupWrapWrapper>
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
                            extra: <GoodsTitleExtra />,
                            wrapperCol: { span: 12 },
                          },
                          fieldProps: {
                            showCount: true,
                            maxLength: 60,
                            isExceed: false,
                          },
                        },
                        {
                          type: 'radio',
                          formItemProps: {
                            label: '支付方式',
                            name: 'payType',
                            initialValue: '1',
                          },
                          fieldProps: {
                            options: [{ label: '在线支付', value: '1' }],
                          },
                        },
                      ]}
                    />
                  </FormGroupWrapWrapper>
                  <FormGroupWrapWrapper
                    id={ModuleConfig.类目属性}
                    title="类目属性"
                  >
                    <CategoryAttributes data={categoryAttributes} />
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
                            name: 'picList',
                            required: true,
                            rules: [
                              {
                                validator: (_: any, list: any[]) => {
                                  if (!list?.length) {
                                    return Promise.reject('请上传主图');
                                  }

                                  if (
                                    list?.some(
                                      (item) =>
                                        item?.checkedInfo?.result === false,
                                    )
                                  ) {
                                    return Promise.reject(
                                      new Error(FROM_ITEM_ERROR_PLACEHOLDER),
                                    );
                                  }

                                  if (list.length < 3) {
                                    return Promise.reject('至少上传3张');
                                  }
                                  return Promise.resolve();
                                },
                              },
                            ],
                            extra: (
                              <Flex vertical>
                                <Typography.Text className="text-description">
                                  1.
                                  最少上次3张，仅支持png/jpg/jpeg格式，比例1:1，宽高至少600*600px，大小5M内
                                </Typography.Text>
                                <Typography.Text className="text-description">
                                  2.
                                  支持批量上传图片，最多上传50张图片，其中前5张会作为商品主图展示，可拖拽调整主图顺序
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
                              maxSize: 5,
                              acceptSuffix: ['.png', '.jpg', '.jpeg'],
                              whRatio: ['1:1'],
                              minImageSize: { width: 600, height: 600 },
                            },
                            extraTagInfo: {
                              maxCount: 5,
                              title: '主图',
                            },
                            topAreaRender: (
                              <ReferenceCommonPlatformImage
                                type="mainImages"
                                form={form}
                                updateFields="picList"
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
                            label: '白底图',
                            name: 'whiteBackGroundPicUrlList',
                            extra: (
                              <Flex vertical>
                                <Typography.Text className="text-description">
                                  1.
                                  纯白背景，无牛皮癣、logo、阴影等；主体完整不变性、居中展示，有效像素宽或高不小于70%
                                </Typography.Text>
                                <Typography.Text className="text-description">
                                  2.
                                  白底图需大于等于600*600，比例要求1：1，支持jpg/jpeg/png格式，大小5M内
                                </Typography.Text>
                              </Flex>
                            ),
                            rules: [...(imageValidatorRules ?? [])],
                          },
                          fieldProps: {
                            canCrop: true,
                            maxSingleSize: MAX_AUTO_CORRECT_IMAGE_SIZE,
                            multiple: false,
                            checkAfterUpload: true,
                            customUploadType: {
                              'image/png': ['.png'],
                              'image/jpeg': ['.jpg', '.jpeg'],
                            },
                            checkRules: {
                              maxSize: 5,
                              acceptSuffix: ['.png', '.jpg', '.jpeg'],
                              whRatio: ['1:1'],
                              minImageSize: { width: 600, height: 600 },
                            },
                            extraElementRender: (props: any) => (
                              <PlatformSelectPackages
                                {...props}
                                checkboxMode="single"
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
                                  1. 仅支持png/jpg/jpeg格式，大小5M内
                                </Typography.Text>
                                <Typography.Text className="text-description">
                                  2.
                                  支持批量上传图片，最多上传50张图片，可拖拽调整主图顺序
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
                              maxSize: 5,
                              acceptSuffix: ['.png', '.jpg', '.jpeg'],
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
                    id={ModuleConfig.价格库存}
                    title="价格库存"
                  >
                    <PriceAndStock />
                  </FormGroupWrapWrapper>
                  <FormGroupWrapWrapper
                    id={ModuleConfig.服务与履约}
                    title="服务与履约"
                  >
                    <ConfigForm
                      proportion={1}
                      list={[
                        {
                          formItemProps: {
                            label: '售后政策',
                            name: [
                              'afterSaleService',
                              'supply_day_return_selector',
                            ],
                            rules: [
                              {
                                required: true,
                                message: '请选择售后政策',
                              },
                            ],
                            extra:
                              '商家需根据商品类目特性，务必准确选择适配该类目的售后政策，商详页将会同步透传所选选项',
                            wrapperCol: { span: 8 },
                          },
                          renderFormItem: () => (
                            <AfterSaleService categoryId={categoryId} />
                          ),
                        },
                        {
                          type: 'radio',
                          formItemProps: {
                            label: '商品重量单位',
                            name: 'weightUnit',
                            initialValue: 0,
                            extra:
                              '如果铺货的时候使用了【按重量】计费的运费模板，则“商品重量”字段必填，否则会导致铺货失败',
                          },
                          fieldProps: {
                            options: [
                              { label: '千克（kg）', value: 0 },
                              { label: '克（g）', value: 1 },
                            ],
                          },
                        },
                        {
                          type: 'inputNumber',
                          formItemProps: {
                            label: '商品重量',
                            name: 'weight',
                            required: false,
                            rules: [
                              () => ({
                                validator(_, value) {
                                  return Promise.resolve();
                                },
                              }),
                            ],
                            wrapperCol: { span: 12 },
                          },

                          fieldProps: {
                            placeholder: '请输入0.001到9999.999之间的整数',
                            min: 0.001,
                            max: 9999.999,
                            precision: 3,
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
    );
  },
);
