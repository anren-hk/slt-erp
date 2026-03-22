import {
  Checkbox,
  ConfigForm,
  Flex,
  Form,
  FROM_ITEM_ERROR_PLACEHOLDER,
  getSpecialCounts,
  imageValidatorRules,
  inputNumberProps,
  MAX_AUTO_CORRECT_IMAGE_SIZE,
  Typography,
  VerticalSplitPane,
  type NewFormInstance,
} from '@slt/base-ui';
import { CategoryAttributes } from './CategoryAttributes';
import { type TaobaoSchemaDTO } from '@slt/services';
import {
  getConfigBySchema,
  getFieldCheckInfo,
  ModuleConfig,
  moduleConfig,
} from './utils';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
} from 'react';
import { SalesInfo } from './SalesInfo';
import { FieldCheckInfo } from '../FieldCheckInfo';
import { PlatformSelectPackages } from '../PlatformSelectPackages';
import { FormGroupWrapWrapper } from '../FormGroupWrapWrapper';
import { useFieldChange } from '../useFieldChange';
import { ShippingLocation } from './ShippingLocation';
import { isNil } from 'lodash-es';
import { GoodsCategoryDisplay } from '../GoodsCategoryDisplay';
import RecentlyUsedCategory from '../../RecentlyUsedCategory';
import { PlatformTypeEnum } from '@slt/utils';
import { ReferenceCommonPlatformImage } from '../ReferenceCommonPlatformImage';
import { useAutoCorrectImages } from '@/hooks/bizHooks';
import { useActions } from '@/store/system';
import { ProductInfo } from './productInfo/ProductInfo';
import { DarwinSkuSalesInfo } from './DarwinSkuSalesInfo';
import { SingleProductInfo } from './SingleProductInfo';

const LABEL_WIDTH = 100;

interface Props {
  schemaList?: TaobaoSchemaDTO[];
  isDarwinSku: boolean;
  form: NewFormInstance<any>;
  categories: Record<string, { categoryName: string; categoryId: string }[][]>;
  setCategories: (
    categories: Record<
      string,
      { categoryName: string; categoryId: string }[][]
    >,
  ) => void;
  onBack?: (isRecentlyUsedCategory?: boolean, isEdit?: boolean) => void;
}

export type TMallInfoEditFormRef = {
  getRecentlyUsedCategory: () => { value: string; label: string }[];
};

export const InfoEditForm = forwardRef<TMallInfoEditFormRef, Props>(
  (props: Props, ref) => {
    const { schemaList, form, categories, isDarwinSku, onBack, setCategories } =
      props;
    const { updateFormValueToLatest } = useActions();

    const [fieldErrorList, setFieldErrorList] = useState<
      Record<
        string,
        Array<{
          name: string;
          error: string[];
        }>
      >
    >({});

    const recentlyCategoryList = useRef<{ value: string; label: string }[]>([]);

    const valuesChangeRef = useRef<number | null>(null);

    const { onAutoCorrectImages } = useAutoCorrectImages(
      form,
      PlatformTypeEnum.天猫,
    );

    const {
      invoiceConfig,
      auctionPointConfig,
      catPropConfig,
      propImageConfig,
      salePropConfig,
      skuConfig,
    } = useMemo(() => {
      return getConfigBySchema(schemaList);
    }, [schemaList]);

    const handleValuesChange = useCallback(() => {
      if (valuesChangeRef.current) {
        clearTimeout(valuesChangeRef.current);
      }

      valuesChangeRef.current = setTimeout(() => {
        valuesChangeRef.current = null;

        form.validateFields().finally(() => {
          onAutoCorrectImages();
          setFieldErrorList(getFieldCheckInfo(form, schemaList));
          updateFormValueToLatest();
        });
      }, 500);
    }, [form, onAutoCorrectImages, schemaList]);

    useFieldChange(form, ['saleProp'], handleValuesChange);
    useFieldChange(form, ['productSpec'], handleValuesChange);
    useFieldChange(form, ['sku'], handleValuesChange);

    useEffect(() => {
      handleValuesChange();
    }, [handleValuesChange]);

    useImperativeHandle(ref, () => ({
      getRecentlyUsedCategory: () => recentlyCategoryList.current,
    }));

    return (
      <Flex flex={1} className="h-full w-full bg-fill-tertiary pt-xs">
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
                id="tmallInfoEditForm"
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
                                platformType={PlatformTypeEnum.天猫}
                              />
                            ),
                          },
                          renderFormItem: () => (
                            <GoodsCategoryDisplay onClickEdit={onBack} />
                          ),
                        },
                        ...(isDarwinSku
                          ? [
                              {
                                formItemProps: {
                                  label: '产品型号',
                                  name: 'productList',
                                  required: true,
                                },
                                renderFormItem: () => (
                                  <ProductInfo
                                    onBack={() => onBack?.(false, true)}
                                  />
                                ),
                              },
                            ]
                          : []),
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
                            wrapperCol: { span: 12 },
                          },
                          fieldProps: {
                            showCount: true,
                            maxLength: 120,
                            isExceed: false,
                          },
                        },
                      ]}
                    />
                  </FormGroupWrapWrapper>
                  <FormGroupWrapWrapper
                    id={ModuleConfig.商品属性}
                    title="商品属性"
                  >
                    {!isDarwinSku ? <SingleProductInfo /> : null}
                    <CategoryAttributes data={catPropConfig} />
                  </FormGroupWrapWrapper>
                  <FormGroupWrapWrapper
                    id={ModuleConfig.销售信息}
                    title="销售信息"
                  >
                    {isDarwinSku ? (
                      <DarwinSkuSalesInfo schemaList={schemaList ?? []} />
                    ) : (
                      <SalesInfo
                        schemaList={schemaList ?? []}
                        salePropConfig={salePropConfig}
                        skuConfig={skuConfig}
                        propImageConfig={propImageConfig}
                      />
                    )}
                  </FormGroupWrapWrapper>
                  <FormGroupWrapWrapper
                    id={ModuleConfig.物流及售后服务}
                    title="物流及售后服务"
                  >
                    <ConfigForm
                      proportion={1}
                      list={[
                        {
                          formItemProps: {
                            label: '发货地',
                            name: 'locationInfo',
                            rules: [
                              { required: true, message: '请选择发货地' },
                            ],
                            wrapperCol: { span: 12 },
                          },
                          renderFormItem: () => <ShippingLocation />,
                        },
                        {
                          type: 'inputNumber',
                          formItemProps: {
                            label: '物流重量(kg)',
                            name: ['item_size_weight', 'item_weight'],
                            extra:
                              '如果铺货的时候使用了【按重量】计费的运费模板，则“商品重量”字段必填，否则会导致铺货失败',
                          },
                          fieldProps: {
                            ...inputNumberProps.weight,
                            min: 0.001,
                            max: 9999.999,
                            className: '!w-[200px]',
                          },
                        },
                        {
                          type: 'inputNumber',
                          formItemProps: {
                            label: '物流体积(m³)',
                            name: ['item_size_weight', 'item_size'],
                            extra:
                              '如果铺货的时候使用了【按体积】计费的运费模板，则“物流体积”字段必填，否则会导致铺货失败',
                          },
                          fieldProps: {
                            step: 0.000001,
                            precision: 6,
                            min: 0.000001,
                            max: 999.999999,
                            className: '!w-[200px]',
                          },
                        },
                        {
                          type: 'checkboxGroup',
                          formItemProps: {
                            label: '发票',
                            name: 'invoice',
                            initialValue: invoiceConfig?.defaultValue
                              ? ['has_invoice']
                              : undefined,
                          },
                          fieldProps: {
                            options: [
                              {
                                value: 'has_invoice',
                                label: '有',
                                disabled: invoiceConfig?.readOnly,
                              },
                            ],
                          },
                        },
                        {
                          type: 'checkboxGroup',
                          formItemProps: {
                            label: '售后服务',
                            name: 'afterSaleService',
                            extra:
                              '凡使用支付宝服务付款购买本店商品，若存在质量问题或与描述不符，本店将主动提供退换货服务并承担来回邮费',
                          },
                          fieldProps: {
                            children: (
                              <Flex vertical>
                                {[
                                  {
                                    value: 'has_warranty',
                                    label: '保修服务',
                                  },
                                  {
                                    value: 'sell_promise',
                                    label: '退换货承诺',
                                  },
                                ].map((option) => (
                                  <Flex key={option.value}>
                                    <Checkbox
                                      className="leading-8"
                                      value={option.value}
                                    >
                                      {option.label}
                                    </Checkbox>
                                  </Flex>
                                ))}
                              </Flex>
                            ),
                          },
                        },
                        {
                          type: 'inputNumber',
                          formItemProps: {
                            label: '返点比例',
                            name: ['auction_point'],
                            extra: `该类商品的最低返点比例为${auctionPointConfig?.minValue}%，设定的返点比例必须是0.5%的整数倍，且不能高于${auctionPointConfig?.maxValue}%`,
                            required: true,
                            rules: [
                              {
                                validator: (_, value) => {
                                  if (isNil(value)) {
                                    return Promise.reject('请输入返点比例');
                                  }

                                  if (
                                    auctionPointConfig &&
                                    Number(value) < auctionPointConfig.minValue
                                  ) {
                                    return Promise.reject('返点比例填写不正确');
                                  }

                                  if (
                                    auctionPointConfig &&
                                    Number(value) > auctionPointConfig.maxValue
                                  ) {
                                    return Promise.reject('返点比例填写不正确');
                                  }

                                  if (Number(value) % 0.5 !== 0) {
                                    return Promise.reject('返点比例填写不正确');
                                  }

                                  return Promise.resolve();
                                },
                              },
                            ],
                            initialValue: auctionPointConfig?.minValue,
                          },
                          fieldProps: {
                            step: 0.01,
                            precision: 2,
                            min: 0.01,
                            max: 100,
                            addonAfter: '%',
                            className: '!w-[200px]',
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
                            label: '宝贝详情',
                            name: 'descriptionList',
                            required: true,
                            rules: [
                              {
                                validator: (_, list) => {
                                  if (!list?.length) {
                                    return Promise.reject(
                                      new Error('请上传宝贝详情'),
                                    );
                                  }

                                  if (
                                    list?.some(
                                      (item: any) =>
                                        item?.checkedInfo?.result === false,
                                    )
                                  ) {
                                    return Promise.reject(
                                      new Error(FROM_ITEM_ERROR_PLACEHOLDER),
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
    );
  },
);
