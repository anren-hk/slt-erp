import { useMemo } from 'react';
import {
  Flex,
  Form,
  Input,
  InputNumber,
  inputNumberProps,
  PlusOutlined,
  PopoverFormItem,
  SysTooltip,
  Select,
  Typography,
  type TableColumnType,
  type FormInstance,
  SingleImageUpload,
  MAX_AUTO_CORRECT_IMAGE_SIZE,
  type NewUploadFile,
} from '@slt/base-ui';
import { BatchModify } from '../../BatchModify';
import { getDefaultValueBySku } from '../utils';
import { getControlPriceRangeText } from '@/components/biz/commodityPriceControl/controlPriceDetailModal/utils';
import { GoodsSpecSelect } from './GoodsSpecSelect';

import { isNil } from 'lodash-es';

import CurrentPlatformSkuModal from '../CurrentPlatformSkuModal';
import type {
  PlatformRolloutShopInfoData,
  TaobaoSchemaDTO,
} from '@slt/services';
import SpecificationCodeText from '../SpecificationCodeText';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import type { TmallDarwinSkuFormValues } from './type';
import { PlatformSelectPackages } from '../PlatformSelectPackages';
import { GoodsDarwinSpecSelect } from './GoodsDarwinSpecSelect';
import { CombinationSpecificationEdit } from './combinationSpecificationSetting/CombinationSpecificationEdit';
import { createCostAuthColumn } from '@/utils/globalAuth';

interface UseSalesInfoColumnsProps {
  form: FormInstance;
  sku: any[];
  saleProp: any;
  productSpec?: TmallDarwinSkuFormValues['productSpec'];
  salePropConfig: any[];
  saleAttribute: string[];
  saleAttributeScenario?: string | null;
  skuExtraList: any[];
  isMultiplePlatformSku?: boolean;
  skuBarcodeTips?: string[];
  skuCategoryOptions?: any[];
  skuQualityTip?: string;
  skuPictureTip?: string;
  isExistControlPrice: boolean;
  categoryId?: string;
  handleBatchModify: (field: string, val: any) => void;

  platformInfoData?: PlatformRolloutShopInfoData;
  propImageConfig?: TaobaoSchemaDTO;
}

export const useSalesInfoColumns = (props: UseSalesInfoColumnsProps) => {
  const {
    form,
    sku,
    productSpec,
    saleProp,
    salePropConfig,
    saleAttribute,
    saleAttributeScenario,
    skuExtraList,
    isMultiplePlatformSku,
    skuBarcodeTips,
    skuCategoryOptions,
    skuQualityTip,
    isExistControlPrice,
    handleBatchModify,
    platformInfoData,
    propImageConfig,
    skuPictureTip,
  } = props;

  const { costVisible } = useCostAuthContext();

  //公共columns
  const commonColumns = useMemo(() => {
    return [
      ...(isExistControlPrice
        ? [
            {
              title: '控价范围',
              key: 'priceRange',
              render: (_: any, _record: any, index: number) => {
                const skuId = sku?.[index]?.skuId;

                const skuExtra = skuExtraList.find(
                  (item) => item.platformDistributionSkuId === skuId,
                );

                return getControlPriceRangeText({
                  controlPriceStart: skuExtra?.priceControls?.[0],
                  controlPriceEnd: skuExtra?.priceControls?.[1],
                });
              },
            },
          ]
        : []),
      createCostAuthColumn(
        {
          title: '成本价',
          key: 'costPrice',
          render: (_: any, _record: any, index: number) => {
            const skuId = sku?.[index]?.skuId;

            const skuExtra = skuExtraList.find(
              (item) => item.platformDistributionSkuId === skuId,
            );

            return skuExtra?.costPrice;
          },
        },
        costVisible,
      ),
      createCostAuthColumn(
        {
          title: '利润率',
          titleRender: (title) => {
            return (
              <Flex gap={4}>
                <Typography.Text>{title}</Typography.Text>
                <SysTooltip title="利润率=（售价-成本价）/成本价" />
              </Flex>
            );
          },
          key: 'profitRate',
          render: (_: any, _record: any, index: number) => {
            const skuId = sku?.[index]?.skuId;
            const skuPrice = sku?.[index]?.skuPrice;

            const skuExtra = skuExtraList.find(
              (item) => item.platformDistributionSkuId === skuId,
            );

            const costPrice = skuExtra?.costPrice;

            if (isNil(skuPrice) || isNil(costPrice)) {
              return undefined;
            }

            if (!Number(costPrice)) {
              return undefined;
            }

            const profitRate = Math.round(
              ((Number(skuPrice) - Number(costPrice)) / Number(costPrice)) *
                100,
            );

            if (profitRate > 0) {
              return `${profitRate}%`;
            }

            return (
              <Typography.Text className="text-red-6">
                {profitRate}%
              </Typography.Text>
            );
          },
        },
        costVisible,
      ),
      {
        title: '定价',
        key: 'pricingPrice',
        render: (_: any, _record: any, index: number) => {
          const skuId = sku?.[index]?.skuId;

          const skuExtra = skuExtraList.find(
            (item) => item.platformDistributionSkuId === skuId,
          );

          return skuExtra?.pricingPrice;
        },
      },
      {
        title: '标准售价',
        key: 'standardPrice',
        render: (_: any, _record: any, index: number) => {
          const skuId = sku?.[index]?.skuId;

          const skuExtra = skuExtraList.find(
            (item) => item.platformDistributionSkuId === skuId,
          );

          return skuExtra?.standardPrice;
        },
      },
      {
        title: '基础分销价',
        key: 'baseDistributionPrice',
        render: (_: any, _record: any, index: number) => {
          const skuId = sku?.[index]?.skuId;

          const skuExtra = skuExtraList.find(
            (item) => item.platformDistributionSkuId === skuId,
          );

          return skuExtra?.basicDistributionPrice;
        },
      },
      {
        title: '最低售价',
        key: 'lowestPrice',
        render: (_: any, _record: any, index: number) => {
          const skuId = sku?.[index]?.skuId;

          const skuExtra = skuExtraList.find(
            (item) => item.platformDistributionSkuId === skuId,
          );

          return skuExtra?.lowestPrice;
        },
      },
    ];
  }, [costVisible, isExistControlPrice, sku, skuExtraList]);

  //选择的类目无销售规格属性的columns
  const noSkuColumns: TableColumnType<any>[] = useMemo(() => {
    return [
      {
        title: '书链通规格',
        titleRender: (text: string) => {
          return (
            <Flex gap={4}>
              <Typography.Text type="danger">*</Typography.Text>
              {text}
            </Flex>
          );
        },
        key: 'outerSku',
        width: 200,
        render: (_: any, _record: any, index: number) => {
          return (
            <Form.Item
              name={[index, 'skuId']}
              className="mb-0"
              rules={[
                {
                  validator: (_, value) =>
                    value
                      ? Promise.resolve()
                      : Promise.reject('书链通规格必填'),
                },
              ]}
            >
              <CurrentPlatformSkuModal
                trigger={(showModal) => {
                  if (!sku?.[index]?.skuId) {
                    return (
                      <Typography.Link
                        className="flex items-center gap-xxs"
                        onClick={showModal}
                      >
                        <PlusOutlined />
                        添加商品规格
                      </Typography.Link>
                    );
                  }

                  const skuName = sku?.[index]?.skuName;
                  if (!isMultiplePlatformSku) {
                    return (
                      <Typography.Text title={skuName}>
                        {skuName}
                      </Typography.Text>
                    );
                  }

                  return (
                    <Typography.Link
                      title={skuName}
                      className="line-clamp-1"
                      onClick={showModal}
                    >
                      {skuName}
                    </Typography.Link>
                  );
                }}
                onOk={(data) => {
                  const { stock, price } = getDefaultValueBySku(
                    data[0],
                    platformInfoData,
                  );
                  form.setFieldValue(
                    ['sku', index, 'skuName'],
                    data[0].distributionSkuName,
                  );
                  form.setFieldValue(['sku', index, 'skuQuantity'], stock);
                  form.setFieldValue(['sku', index, 'skuPrice'], price);
                }}
              />
            </Form.Item>
          );
        },
      },
      {
        title: '规格编码',
        key: 'skuCode',
        render: (_: any, _record: any, index: number) => {
          const skuId = sku?.[index]?.skuId;

          const skuExtra = skuExtraList.find(
            (item) => item.platformDistributionSkuId === skuId,
          );

          return (
            <SpecificationCodeText
              text={skuExtra?.platformDistributionSkuCode}
              distributionType={skuExtra?.distributionType}
            />
          );
        },
      },
      {
        title: '库存',
        titleRender: (text: string) => {
          return !isMultiplePlatformSku ? (
            <BatchModify
              title={
                <Flex gap={4}>
                  <Typography.Text type="danger">*</Typography.Text>
                  {text}
                </Flex>
              }
              fieldProps={{
                ...inputNumberProps.int,
                min: 0,
                max: 1000000,
              }}
              handleSubmit={(val) => handleBatchModify('skuQuantity', val)}
            />
          ) : (
            <Flex gap={4}>
              <Typography.Text type="danger">*</Typography.Text>
              {text}
            </Flex>
          );
        },
        key: 'skuQuantity',
        width: 120,

        render: (_: any, _record: any, index: number) => {
          const skuName = form.getFieldValue(['sku', index, 'skuName']);
          return (
            <PopoverFormItem
              name={[index, 'skuQuantity']}
              className="mb-0"
              rules={[
                {
                  validator: (_, value) => {
                    if (isNil(value)) {
                      return Promise.reject('库存必填');
                    }

                    if (Number(value) < 0 || Number(value) > 1000000) {
                      return Promise.reject('库存为0～1000000之间的值');
                    }

                    return Promise.resolve();
                  },
                },
              ]}
            >
              <InputNumber
                placeholder="请输入"
                {...inputNumberProps.int}
                min={0}
                max={1000000}
                disabled={!skuName}
              />
            </PopoverFormItem>
          );
        },
      },
      {
        title: '售价',
        titleRender: (text: string) => {
          return !isMultiplePlatformSku ? (
            <BatchModify
              title={
                <Flex gap={4}>
                  <Typography.Text type="danger">*</Typography.Text>
                  {text}
                </Flex>
              }
              fieldProps={{
                ...inputNumberProps.price,
                min: 0.01,
                max: 1000000,
              }}
              handleSubmit={(val) => handleBatchModify('skuPrice', val)}
            />
          ) : (
            <Flex gap={4}>
              <Typography.Text type="danger">*</Typography.Text>
              {text}
            </Flex>
          );
        },
        key: 'skuPrice',
        width: 120,
        render: (_: any, _record: any, index: number) => {
          const skuId = sku?.[index]?.skuId;
          const skuName = form.getFieldValue(['sku', index, 'skuName']);
          const skuExtra = skuExtraList.find(
            (item) => item.platformDistributionSkuId === skuId,
          );

          const [min, max] = skuExtra?.priceControls ?? [];

          return (
            <PopoverFormItem
              name={[index, 'skuPrice']}
              className="mb-0"
              rules={[
                {
                  validator: (_, value) =>
                    vavalidatorSkuPriceRule(value, min, max),
                },
              ]}
            >
              <InputNumber
                placeholder="请输入"
                {...inputNumberProps.price}
                disabled={!skuName}
                min={0.01}
                max={1000000}
              />
            </PopoverFormItem>
          );
        },
      },
      ...commonColumns,
    ];
  }, [
    commonColumns,
    form,
    handleBatchModify,
    isMultiplePlatformSku,
    platformInfoData,
    sku,
    skuExtraList,
  ]);

  //选择的类目有销售规格属性的columns
  const columns: TableColumnType<any>[] = useMemo(() => {
    return [
      {
        title: 'SKU搜索主图',
        titleRender: (title) => {
          return (
            <Flex gap={4}>
              <Typography.Text>{title}</Typography.Text>
              {skuPictureTip ? (
                <SysTooltip
                  rootClassName="max-w-[600px]"
                  title={
                    <div
                      className="flex flex-col"
                      dangerouslySetInnerHTML={{ __html: skuPictureTip }}
                    />
                  }
                />
              ) : null}
            </Flex>
          );
        },
        key: 'skuPicture',
        width: 120,
        render: (_: any, _record: any, index: number) => {
          return (
            <PopoverFormItem
              name={[index, 'skuPicture']}
              className="mb-0"
              rules={[
                {
                  validator: (_, value: NewUploadFile[]) => {
                    if (!value) {
                      return Promise.resolve();
                    }

                    if (
                      value?.some(
                        (item) => item?.checkedInfo?.result === false,
                      ) ||
                      value?.some((item) => item?.isCorrected)
                    ) {
                      // 需要占位，不让无法撑开formItem
                      return Promise.reject(new Error('\u200B'));
                    }

                    return Promise.resolve();
                  },
                },
              ]}
            >
              <SingleImageUpload
                {...{
                  noClick: true,
                  customUploadType: {
                    'image/png': ['.png'],
                    'image/jpeg': ['.jpg', '.jpeg'],
                  },
                  maxSingleSize: MAX_AUTO_CORRECT_IMAGE_SIZE,
                  checkAfterUpload: true,
                  checkRules: {
                    acceptSuffix: ['.png', '.jpg', '.jpeg'],
                    maxSize: 10,
                    whRatio: ['1:1'],
                  },
                  extraElementRender: (props: any) => (
                    <PlatformSelectPackages
                      {...props}
                      accept={['.png', '.jpg', '.jpeg']}
                    />
                  ),
                }}
              />
            </PopoverFormItem>
          );
        },
      },
      ...(
        (saleAttribute?.length
          ? salePropConfig
              ?.toReversed()
              .filter((config) => saleAttribute.includes(config.id))
          : []) ?? []
      ).map((item) => ({
        title: item.name,
        key: item.id,
        width: 120,
        render: (_: any, _record: any, index: number) => {
          const targetId = sku?.[index]?.props?.[item.id];
          const text = saleProp?.[item.id]?.find(
            (item: any) => item.id === targetId,
          )?.label;

          if (!text) {
            return null;
          }

          return (
            <Typography.Text title={text} className="line-clamp-1">
              {text}
            </Typography.Text>
          );
        },
        onCell: (_record: any, index = 0) => {
          const prevRow = sku?.[index - 1];
          const nextRow = sku?.[index + 1];
          const record = sku?.[index];

          if (
            prevRow &&
            prevRow?.props?.[item.id] === record?.props?.[item.id]
          ) {
            return {
              rowSpan: 0,
            };
          }

          let rowSpan = 1;

          if (nextRow?.props?.[item.id] === record?.props?.[item.id]) {
            let count = 1;
            for (let i = index + 1; i < sku?.length; i++) {
              if (sku[i]?.props?.[item.id] === record.props?.[item.id]) {
                count++;
              } else {
                break;
              }
            }

            rowSpan = count;
          }

          return {
            rowSpan,
          };
        },
      })),
      {
        title: '书链通规格',
        hidden:
          !!saleAttribute?.length &&
          saleAttributeScenario !== 'scenario1' &&
          saleAttributeScenario !== 'scenario3',
        titleRender: (text: string) => {
          return (
            <Flex gap={4}>
              <Typography.Text type="danger">*</Typography.Text>
              {text}
            </Flex>
          );
        },
        key: 'outerSku',
        width: 200,
        render: (_: any, _record: any, index: number) => {
          return (
            <Form.Item
              name={[index, 'skuId']}
              className="mb-0"
              rules={[
                {
                  validator: (_, value) =>
                    value
                      ? Promise.resolve()
                      : Promise.reject('书链通规格必填'),
                },
              ]}
            >
              {saleAttribute?.length ? (
                <GoodsSpecSelect
                  isSkuNameOnlyDisplay={
                    !(
                      saleAttributeScenario === 'scenario1' ||
                      saleAttributeScenario === 'scenario3'
                    )
                  }
                  salePropConfig={salePropConfig}
                  propImageConfig={propImageConfig}
                  index={index}
                />
              ) : (
                <CurrentPlatformSkuModal
                  trigger={(showModal) => {
                    if (!sku?.[index]?.skuId) {
                      return (
                        <Typography.Link
                          className="flex items-center gap-xxs"
                          onClick={showModal}
                        >
                          <PlusOutlined />
                          添加商品规格
                        </Typography.Link>
                      );
                    }

                    const skuName = sku?.[index]?.skuName;
                    if (!isMultiplePlatformSku) {
                      return (
                        <Typography.Text title={skuName}>
                          {skuName}
                        </Typography.Text>
                      );
                    }

                    return (
                      <Typography.Link
                        title={skuName}
                        className="line-clamp-1"
                        onClick={showModal}
                      >
                        {skuName}
                      </Typography.Link>
                    );
                  }}
                  onOk={(data) => {
                    const { stock, price } = getDefaultValueBySku(
                      data[0],
                      platformInfoData,
                    );
                    form.setFieldValue(
                      ['sku', index, 'skuName'],
                      data[0].distributionSkuName,
                    );
                    form.setFieldValue(['sku', index, 'skuQuantity'], stock);
                    form.setFieldValue(['sku', index, 'skuPrice'], price);
                  }}
                />
              )}
            </Form.Item>
          );
        },
      },

      {
        title: '规格编码',
        key: 'skuCode',
        render: (_: any, _record: any, index: number) => {
          const skuId = sku?.[index]?.skuId;

          const skuExtra = skuExtraList.find(
            (item) => item.platformDistributionSkuId === skuId,
          );
          return (
            <SpecificationCodeText
              text={skuExtra?.platformDistributionSkuCode}
              distributionType={skuExtra?.distributionType}
            />
          );
        },
      },
      {
        title: '库存',
        titleRender: (text: string) => {
          return !isMultiplePlatformSku || saleAttribute?.length ? (
            <BatchModify
              title={
                <Flex gap={4}>
                  <Typography.Text type="danger">*</Typography.Text>
                  {text}
                </Flex>
              }
              fieldProps={{
                ...inputNumberProps.int,
                min: 0,
                max: 1000000,
              }}
              handleSubmit={(val) => handleBatchModify('skuQuantity', val)}
            />
          ) : (
            <Flex gap={4}>
              <Typography.Text type="danger">*</Typography.Text>
              {text}
            </Flex>
          );
        },
        key: 'skuQuantity',
        width: 120,
        render: (_: any, _record: any, index: number) => {
          const skuName = form.getFieldValue(['sku', index, 'skuName']);
          return (
            <PopoverFormItem
              name={[index, 'skuQuantity']}
              className="mb-0"
              rules={[
                {
                  validator: (_, value) => {
                    if (isNil(value)) {
                      return Promise.reject('库存必填');
                    }

                    if (Number(value) < 0 || Number(value) > 1000000) {
                      return Promise.reject('库存为0～1000000之间的值');
                    }

                    return Promise.resolve();
                  },
                },
              ]}
            >
              <InputNumber
                placeholder="请输入"
                {...inputNumberProps.int}
                disabled={isMultiplePlatformSku ? !skuName : false}
                min={0}
                max={1000000}
              />
            </PopoverFormItem>
          );
        },
      },
      {
        title: '售价',
        titleRender: (text: string) => {
          return !isMultiplePlatformSku || saleAttribute?.length ? (
            <BatchModify
              title={
                <Flex gap={4}>
                  <Typography.Text type="danger">*</Typography.Text>
                  {text}
                </Flex>
              }
              fieldProps={{
                ...inputNumberProps.price,
                min: 0.01,
                max: 1000000,
              }}
              handleSubmit={(val) => handleBatchModify('skuPrice', val)}
            />
          ) : (
            <Flex gap={4}>
              <Typography.Text type="danger">*</Typography.Text>
              {text}
            </Flex>
          );
        },
        key: 'skuPrice',
        width: 120,
        render: (_: any, _record: any, index: number) => {
          const skuId = sku?.[index]?.skuId;

          const skuExtra = skuExtraList.find(
            (item) => item.platformDistributionSkuId === skuId,
          );

          const [min, max] = skuExtra?.priceControls ?? [];
          const skuName = form.getFieldValue(['sku', index, 'skuName']);
          return (
            <PopoverFormItem
              name={[index, 'skuPrice']}
              className="mb-0"
              rules={[
                {
                  validator: (_, value) =>
                    vavalidatorSkuPriceRule(value, min, max),
                },
              ]}
            >
              <InputNumber
                placeholder="请输入"
                {...inputNumberProps.price}
                disabled={isMultiplePlatformSku ? !skuName : false}
                min={0.01}
                max={1000000}
              />
            </PopoverFormItem>
          );
        },
      },
      {
        title: '商品条形码',
        hidden: !saleAttribute?.length,
        titleRender: (title) => {
          return (
            <Flex gap={4}>
              <Typography.Text>{title}</Typography.Text>
              <SysTooltip
                title={
                  <>
                    {skuBarcodeTips?.map((item, i) => (
                      <div key={i}>{item}</div>
                    ))}
                  </>
                }
              />
            </Flex>
          );
        },
        key: 'skuBarcode',
        width: 120,
        render: (_: any, _record: any, index: number) => {
          return (
            <PopoverFormItem name={[index, 'skuBarcode']} className="mb-0">
              <Input placeholder="请输入" maxLength={32} />
            </PopoverFormItem>
          );
        },
      },
      {
        title: 'SKU分类',
        hidden: !saleAttribute?.length,
        titleRender: (title) => {
          return (
            <Flex gap={4}>
              <Typography.Text>{title}</Typography.Text>
              {skuQualityTip ? (
                <SysTooltip
                  rootClassName="max-w-none"
                  title={
                    <div
                      className="flex flex-col"
                      dangerouslySetInnerHTML={{ __html: skuQualityTip }}
                    />
                  }
                />
              ) : null}
            </Flex>
          );
        },
        key: 'skuQuality',
        width: 200,
        render: (_: any, _record: any, index: number) => {
          return (
            <PopoverFormItem name={[index, 'skuQuality']} className="mb-0">
              <Select placeholder="请输入" options={skuCategoryOptions} />
            </PopoverFormItem>
          );
        },
      },
      ...commonColumns,
    ];
  }, [
    commonColumns,
    form,
    handleBatchModify,
    isMultiplePlatformSku,
    platformInfoData,
    propImageConfig,
    saleAttribute,
    saleAttributeScenario,
    saleProp,
    salePropConfig,
    sku,
    skuBarcodeTips,
    skuCategoryOptions,
    skuExtraList,
    skuQualityTip,
  ]);

  // sku 销售规格属性的 columns
  const darwinSkuColumns: TableColumnType<any>[] = useMemo(() => {
    return [
      {
        title: 'SKU搜索主图',
        titleRender: (title) => {
          return (
            <Flex gap={4}>
              <Typography.Text>{title}</Typography.Text>
              {skuPictureTip ? (
                <SysTooltip
                  rootClassName="max-w-[600px]"
                  title={
                    <div
                      className="flex flex-col"
                      dangerouslySetInnerHTML={{ __html: skuPictureTip }}
                    />
                  }
                />
              ) : null}
            </Flex>
          );
        },
        key: 'skuPicture',
        width: 120,
        render: (_: any, _record: any, index: number) => {
          return (
            <Form.Item
              name={[index, 'skuPicture']}
              className="mb-0"
              rules={[
                {
                  validator: (_, value: NewUploadFile[]) => {
                    if (!value) {
                      return Promise.resolve();
                    }

                    if (
                      value?.some(
                        (item) => item?.checkedInfo?.result === false,
                      ) ||
                      value?.some((item) => item?.isCorrected)
                    ) {
                      // 需要占位，不让无法撑开formItem
                      return Promise.reject(new Error('\u200B'));
                    }

                    return Promise.resolve();
                  },
                },
              ]}
            >
              <SingleImageUpload
                {...{
                  noClick: true,
                  customUploadType: {
                    'image/png': ['.png'],
                    'image/jpeg': ['.jpg', '.jpeg'],
                  },
                  maxSingleSize: MAX_AUTO_CORRECT_IMAGE_SIZE,
                  checkAfterUpload: true,
                  checkRules: {
                    acceptSuffix: ['.png', '.jpg', '.jpeg'],
                    maxSize: 10,
                    whRatio: ['1:1'],
                  },
                  extraElementRender: (props: any) => (
                    <PlatformSelectPackages
                      {...props}
                      accept={['.png', '.jpg', '.jpeg']}
                    />
                  ),
                }}
              />
            </Form.Item>
          );
        },
      },
      {
        title: '产品规格',
        key: 'productSpec',
        width: 160,
        render: (_: any, _record: any, index: number) => {
          const targetId = sku?.[index]?.props?.productSpec;
          const targetSpec = productSpec?.find((item) => item.uid === targetId);
          const { name } = targetSpec ?? {};

          if (!name) {
            return null;
          }

          return (
            <Flex gap={4} className="w-full">
              <Typography.Text title={name} className="w-0 flex-1 truncate">
                {name}
              </Typography.Text>
              {targetSpec?.isGroup ? (
                <CombinationSpecificationEdit data={targetSpec} />
              ) : null}
            </Flex>
          );
        },
        onCell: (_record: any, index = 0) => {
          const prevRow = sku?.[index - 1];
          const nextRow = sku?.[index + 1];
          const record = sku?.[index];

          if (
            prevRow &&
            prevRow?.props?.productSpec === record?.props?.productSpec
          ) {
            return {
              rowSpan: 0,
            };
          }

          let rowSpan = 1;

          if (nextRow?.props?.productSpec === record?.props?.productSpec) {
            let count = 1;
            for (let i = index + 1; i < sku?.length; i++) {
              if (sku[i]?.props?.productSpec === record.props?.productSpec) {
                count++;
              } else {
                break;
              }
            }

            rowSpan = count;
          }

          return {
            rowSpan,
          };
        },
      },
      ...(
        (saleAttribute?.length
          ? salePropConfig
              ?.toReversed()
              .filter((config) => saleAttribute.includes(config.id))
          : []) ?? []
      ).map((item) => ({
        title: item.name,
        key: item.id,
        width: 120,
        render: (_: any, _record: any, index: number) => {
          const targetId = sku?.[index]?.props?.[item.id];
          const text = saleProp?.[item.id]?.find(
            (item: any) => item.id === targetId,
          )?.label;

          if (!text) {
            return null;
          }

          return (
            <Typography.Text title={text} className="line-clamp-1">
              {text}
            </Typography.Text>
          );
        },
        onCell: (_record: any, index = 0) => {
          const prevRow = sku?.[index - 1];
          const nextRow = sku?.[index + 1];
          const record = sku?.[index];

          if (
            prevRow &&
            prevRow?.props?.[item.id] === record?.props?.[item.id]
          ) {
            return {
              rowSpan: 0,
            };
          }

          let rowSpan = 1;

          if (nextRow?.props?.[item.id] === record?.props?.[item.id]) {
            let count = 1;
            for (let i = index + 1; i < sku?.length; i++) {
              if (sku[i]?.props?.[item.id] === record.props?.[item.id]) {
                count++;
              } else {
                break;
              }
            }

            rowSpan = count;
          }

          return {
            rowSpan,
          };
        },
      })),
      {
        title: '书链通规格',
        titleRender: (text: string) => {
          return (
            <Flex gap={4}>
              <Typography.Text type="danger">*</Typography.Text>
              {text}
            </Flex>
          );
        },
        key: 'outerSku',
        width: 160,
        render: (_: any, _record: any, index: number) => {
          return (
            <Form.Item
              name={[index, 'skuId']}
              className="mb-0"
              rules={[
                {
                  validator: (_, value) =>
                    value
                      ? Promise.resolve()
                      : Promise.reject('书链通规格必填'),
                },
              ]}
            >
              <GoodsDarwinSpecSelect index={index} />
            </Form.Item>
          );
        },
      },
      {
        title: '规格编码',
        key: 'skuCode',
        render: (_: any, _record: any, index: number) => {
          const skuId = sku?.[index]?.skuId;

          const skuExtra = skuExtraList.find(
            (item) => item.platformDistributionSkuId === skuId,
          );
          return (
            <SpecificationCodeText
              text={skuExtra?.platformDistributionSkuCode}
              distributionType={skuExtra?.distributionType}
            />
          );
        },
      },
      {
        title: '库存',
        titleRender: (text: string) => {
          return (
            <BatchModify
              title={
                <Flex gap={4}>
                  <Typography.Text type="danger">*</Typography.Text>
                  {text}
                </Flex>
              }
              fieldProps={{
                ...inputNumberProps.int,
                min: 0,
                max: 1000000,
              }}
              handleSubmit={(val) => handleBatchModify('skuQuantity', val)}
            />
          );
        },
        key: 'skuQuantity',
        width: 120,
        render: (_: any, _record: any, index: number) => {
          const skuName = form.getFieldValue(['sku', index, 'skuName']);
          return (
            <PopoverFormItem
              name={[index, 'skuQuantity']}
              className="mb-0"
              rules={[
                {
                  validator: (_, value) => {
                    if (isNil(value)) {
                      return Promise.reject('库存必填');
                    }

                    if (Number(value) < 0 || Number(value) > 1000000) {
                      return Promise.reject('库存为0～1000000之间的值');
                    }

                    return Promise.resolve();
                  },
                },
              ]}
            >
              <InputNumber
                placeholder="请输入"
                {...inputNumberProps.int}
                disabled={isMultiplePlatformSku ? !skuName : false}
                min={0}
                max={1000000}
              />
            </PopoverFormItem>
          );
        },
      },
      {
        title: '售价',
        titleRender: (text: string) => {
          return (
            <BatchModify
              title={
                <Flex gap={4}>
                  <Typography.Text type="danger">*</Typography.Text>
                  {text}
                </Flex>
              }
              fieldProps={{
                ...inputNumberProps.price,
                min: 0.01,
                max: 1000000,
              }}
              handleSubmit={(val) => handleBatchModify('skuPrice', val)}
            />
          );
        },
        key: 'skuPrice',
        width: 120,
        render: (_: any, _record: any, index: number) => {
          const skuId = sku?.[index]?.skuId;

          const skuExtra = skuExtraList.find(
            (item) => item.platformDistributionSkuId === skuId,
          );

          const [min, max] = skuExtra?.priceControls ?? [];
          const skuName = form.getFieldValue(['sku', index, 'skuName']);
          return (
            <PopoverFormItem
              name={[index, 'skuPrice']}
              className="mb-0"
              rules={[
                {
                  validator: (_, value) =>
                    vavalidatorSkuPriceRule(value, min, max),
                },
              ]}
            >
              <InputNumber
                placeholder="请输入"
                {...inputNumberProps.price}
                disabled={isMultiplePlatformSku ? !skuName : false}
                min={0.01}
                max={1000000}
              />
            </PopoverFormItem>
          );
        },
      },
      ...commonColumns,
    ];
  }, [
    commonColumns,
    form,
    handleBatchModify,
    isMultiplePlatformSku,
    platformInfoData,
    saleAttribute,
    saleAttributeScenario,
    saleProp,
    salePropConfig,
    sku,
    skuBarcodeTips,
    skuCategoryOptions,
    skuExtraList,
    skuQualityTip,
  ]);

  return {
    darwinSkuColumns,
    noSkuColumns,
    columns,
  };
};

const vavalidatorSkuPriceRule = (
  value?: string | number,
  min?: string | number,
  max?: string | number,
) => {
  if (isNil(value)) {
    return Promise.reject('售价必填');
  }

  if (Number(value) < 0.01 || Number(value) > 1000000) {
    return Promise.reject('价格为0.01～1000000.00之间的值');
  }

  if (!isNil(min) && Number(value) < Number(min)) {
    // 判断控价范围
    return Promise.reject('超过供应商控价范围');
  }

  if (!isNil(max) && Number(value) > Number(max)) {
    // 判断控价范围
    return Promise.reject('超过供应商控价范围');
  }

  return Promise.resolve();
};
