import {
  Flex,
  Form,
  Input,
  InputNumber,
  inputNumberProps,
  msgError,
  msgSuccess,
  PlusOutlined,
  PopoverFormItem,
  Select,
  SysTooltip,
  Table,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { AddPlatformInfoSkuModal } from '@/components/biz';
import { net } from '@slt/net';
import {
  basicPlatformRolloutGoodsDataSkuExtra,
  xhsRolloutInvokeGetVariations,
  type BasicPlatformRolloutGoodsDataSkuExtraDTO,
} from '@slt/services';
import { echoUploadImg, PlatformTypeEnum } from '@slt/utils';
import { useRequest } from 'ahooks';
import { isNil } from 'lodash-es';
import { useEffect, useMemo, useState } from 'react';
import { useGoodsStoreInfoContext } from '../../../context';
import { BatchModify } from '../../BatchModify';
import { usePlatformInfoContext } from '../../platformInfoContext';
import { SpecificationSort } from '../SpecificationSort';
import { getDefaultValueBySku } from '../utils';
import { SpecificationInput } from './SpecificationInput';
import { createStyles } from 'antd-style';
import { useQuery } from '@slt/net-query';
import { getControlPriceRangeText } from '@/components/biz/commodityPriceControl/controlPriceDetailModal/utils';
import SpecificationCodeText from '../SpecificationCodeText';
import { ReferenceCommonPlatformImage } from '../ReferenceCommonPlatformImage';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import { createCostAuthColumn } from '@/utils/globalAuth';

interface Props {
  categoryLeafId?: string;
}

export const PriceAndStock = (props: Props) => {
  const { categoryLeafId } = props;

  const form = Form.useFormInstance();

  const { data: platformInfoData } = usePlatformInfoContext();
  const { platformInfo } = useGoodsStoreInfoContext();

  const { costVisible } = useCostAuthContext();

  const originalSkuIds = useMemo(() => {
    return platformInfo?.distributionSku?.map((item: any) => item.id) ?? [];
  }, [platformInfo]);

  const specInfo = Form.useWatch('specInfo', form);
  const specList = Form.useWatch('specList', form);
  const rolloutSkuList = Form.useWatch('rolloutSkuList', form);

  const { data: dataSpec } = useQuery(
    xhsRolloutInvokeGetVariations({
      platformCategoryId: categoryLeafId!,
    }),
    {
      queryOptions: {
        enabled: !!categoryLeafId,
      },
    },
  );

  useEffect(() => {
    const specInfo = form.getFieldValue('specInfo');

    if (!specInfo) {
      form.resetFields(['specInfo']);
    }
  }, [dataSpec, form]);

  const handleAddGoodsSpec = (skuList: any[]) => {
    form.setFieldValue('specList', [
      ...specList,
      ...skuList.map((item: any) => ({
        id: item.skuId,
        label: item.skuName,
        img: item.mainImageUrl ? [echoUploadImg(item.mainImageUrl)] : undefined,
      })),
    ]);

    form.setFieldValue('rolloutSkuList', [
      ...rolloutSkuList,
      ...skuList.map((sku) => {
        const { stock, price } = getDefaultValueBySku(sku, platformInfoData);

        return {
          id: sku.skuId,
          quantity: stock,
          price,
          barcode: platformInfo?.isbn,
          extPrice: sku.pricingPrice,
        };
      }),
    ]);
  };

  const handleSortSpecList = (data: any[]) => {
    const newRolloutSkuList: any[] = [];

    data.forEach((item) => {
      const targetSku = rolloutSkuList?.find((sku: any) => sku.id === item.id);

      newRolloutSkuList.push(targetSku);
    });

    form.setFieldsValue({
      specList: data,
      rolloutSkuList: newRolloutSkuList,
    });
  };

  const handleDeleteSpec = (id: string) => {
    const isExistOriginalSku = rolloutSkuList
      ?.filter((item: any) => item.id !== id)
      .some((item: any) => originalSkuIds.includes(item.id));

    if (!isExistOriginalSku) {
      msgError('至少保留1个当前商品规格');
      return;
    }

    form.setFieldsValue({
      specList: specList?.filter((item: any) => item.id !== id),
      rolloutSkuList: rolloutSkuList?.filter((item: any) => item.id !== id),
    });

    msgSuccess('删除成功');
  };

  const [skuExtraList, setSkuExtraList] = useState<
    BasicPlatformRolloutGoodsDataSkuExtraDTO[]
  >([]);

  const { runAsync: getSkuExtra } = useRequest(
    (ids: string[]) =>
      net.fetch(
        basicPlatformRolloutGoodsDataSkuExtra({
          platformType: PlatformTypeEnum.小红书,
          platformDistributionSkuIds: ids,
        }),
      ),
    {
      manual: true,
    },
  );

  const isExistControlPrice = useMemo(() => {
    return skuExtraList
      .filter((item) =>
        rolloutSkuList?.some(
          (sku: any) => sku.id === item.platformDistributionSkuId,
        ),
      )
      .some((item) => item.priceControls?.length);
  }, [rolloutSkuList, skuExtraList]);

  useEffect(() => {
    if (rolloutSkuList?.length) {
      const skuIds = rolloutSkuList
        .map((item: any) => item.id)
        ?.filter(
          (skuId: string) =>
            !skuExtraList.some(
              (extra) => extra.platformDistributionSkuId === skuId,
            ),
        );

      if (skuIds.length) {
        getSkuExtra(skuIds).then((res) => {
          setSkuExtraList([
            ...skuExtraList,
            ...(res.data?.skuExtraInfoList ?? []),
          ]);
        });
      }
    }
  }, [getSkuExtra, rolloutSkuList, skuExtraList]);

  const handleBatchModify = (key: string, val: number) => {
    form.setFieldsValue({
      rolloutSkuList: rolloutSkuList?.map((item: any) => ({
        ...item,
        [key]: val,
      })),
    });
  };

  const columns: TableColumnType<any>[] = [
    {
      title: specInfo?.label,
      key: 'name',
      width: 200,
      render: (_: any, _record: any, index: number) => {
        const targetSku = rolloutSkuList?.[index];
        const targetSpec = specList?.find(
          (item: any) => item.id === targetSku?.id,
        );

        return targetSpec?.label;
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
              max: 100000,
            }}
            handleSubmit={(val) => handleBatchModify('quantity', val)}
          />
        );
      },
      key: 'quantity',
      width: 120,
      render: (_: any, _record: any, index: number) => {
        return (
          <PopoverFormItem
            name={[index, 'quantity']}
            className="mb-0"
            rules={[
              {
                validator: (_, value) => {
                  if (isNil(value)) {
                    return Promise.reject('库存数量必填');
                  }

                  if (Number(value) < 0 || Number(value) > 100000) {
                    return Promise.reject('库存为0～100000之间的值');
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
              max={100000}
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
              min: 0.1,
              max: 100000,
            }}
            handleSubmit={(val) => handleBatchModify('price', val)}
          />
        );
      },
      key: 'price',
      width: 120,
      render: (_: any, _record: any, index: number) => {
        const skuId = rolloutSkuList?.[index]?.id;

        const skuExtra = skuExtraList.find(
          (item) => item.platformDistributionSkuId === skuId,
        );

        const [min, max] = skuExtra?.priceControls ?? [];

        return (
          <PopoverFormItem
            name={[index, 'price']}
            className="mb-0"
            rules={[
              {
                validator: (_, value) => {
                  if (isNil(value)) {
                    return Promise.reject('售价必填');
                  }
                  if (Number(value) < 0.1 || Number(value) > 100000) {
                    return Promise.reject('价格为0.1～100000.00之间的值');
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
                },
              },
            ]}
          >
            <InputNumber
              placeholder="请输入"
              {...inputNumberProps.price}
              min={0.1}
              max={100000}
            />
          </PopoverFormItem>
        );
      },
    },
    ...(isExistControlPrice
      ? [
          {
            title: '控价范围',
            key: 'priceRange',
            render: (_: any, _record: any, index: number) => {
              const skuId = rolloutSkuList?.[index]?.id;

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
          const skuId = rolloutSkuList?.[index]?.id;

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
          const skuId = rolloutSkuList?.[index]?.id;
          const skuPrice = rolloutSkuList?.[index]?.price;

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
            ((Number(skuPrice) - Number(costPrice)) / Number(costPrice)) * 100,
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
      title: '市场价',
      titleRender: (title: string) => {
        return (
          <Flex gap={4}>
            <Typography.Text>{title}</Typography.Text>
            <SysTooltip title="指商品的专柜价、吊牌价、正品零售价、厂商指导价或该商品的曾经展示过的销售价等" />
          </Flex>
        );
      },
      key: 'extPrice',
      width: 120,
      render: (_: any, _record: any, index: number) => {
        const skuPrice = rolloutSkuList?.[index]?.price;

        return (
          <PopoverFormItem
            name={[index, 'extPrice']}
            className="mb-0"
            rules={[
              {
                validator: (_, value) => {
                  if (!isNil(value) && !isNil(skuPrice)) {
                    if (Number(value) < Number(skuPrice)) {
                      return Promise.reject('市场价必须≥售价');
                    }

                    if (Number(value) > Number(skuPrice) * 5) {
                      return Promise.reject('市场价不能超过售价的5倍');
                    }
                  }

                  return Promise.resolve();
                },
              },
            ]}
          >
            <InputNumber
              placeholder="请输入"
              {...inputNumberProps.price}
              min={0.1}
              max={100000}
            />
          </PopoverFormItem>
        );
      },
    },
    {
      title: '条形码',
      width: 200,
      titleRender: (title: string) => {
        return (
          <Flex gap={4}>
            <Typography.Text>{title}</Typography.Text>
            <SysTooltip
              title={
                <>
                  1.入小红书仓商品的条形码必填
                  <br />
                  2.长度不超过28个字符
                  <br />
                  3.只支持字母大小写、数字、-、_和*
                </>
              }
            />
          </Flex>
        );
      },
      key: 'barcode',
      render: (_: any, _record: any, index: number) => {
        return (
          <PopoverFormItem
            name={[index, 'barcode']}
            className="mb-0"
            rules={[
              {
                pattern: /^[a-zA-Z0-9\-_*]+$/,
                message: '只能包含字母、数字、-、_ 和 *',
              },
            ]}
          >
            <Input placeholder="请输入" maxLength={28} showCount />
          </PopoverFormItem>
        );
      },
    },
    {
      title: '定价',
      key: 'pricingPrice',
      render: (_: any, _record: any, index: number) => {
        const skuId = rolloutSkuList?.[index]?.id;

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
        const skuId = rolloutSkuList?.[index]?.id;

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
        const skuId = rolloutSkuList?.[index]?.id;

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
        const skuId = rolloutSkuList?.[index]?.id;

        const skuExtra = skuExtraList.find(
          (item) => item.platformDistributionSkuId === skuId,
        );

        return skuExtra?.lowestPrice;
      },
    },
    {
      title: '规格编码',
      key: 'specCode',
      render: (_: any, _record: any, index: number) => {
        const skuId = rolloutSkuList?.[index]?.id;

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
  ];

  return (
    <Flex vertical gap={12} className="mx-lg">
      <Flex vertical gap={8}>
        <Flex gap={4}>
          <Typography.Text>商品规格</Typography.Text>
          <Typography.Text className="text-description">
            支持将当前商品部分规格铺货至平台，但是至少保留当前商品的1个规格，规格名称支持修改，也支持添加其它商品规格一起铺货到平台
          </Typography.Text>
        </Flex>
        <Flex vertical className="bg-fill-quaternary p-sm">
          <Flex justify="space-between">
            <Form.Item
              label={
                <Typography.Text className="text-base font-strong">
                  规格名
                </Typography.Text>
              }
              labelCol={{ flex: '50px' }}
              name="specInfo"
              required={false}
              initialValue={
                dataSpec?.variations?.[0]
                  ? {
                      value: dataSpec.variations[0].id,
                      label: dataSpec.variations[0].name,
                    }
                  : undefined
              }
              rules={[{ required: true, message: '请选择平台规格名' }]}
            >
              <Select
                className="!w-[150px]"
                labelInValue
                options={dataSpec?.variations.map((item) => ({
                  label: item.name,
                  value: item.id,
                }))}
              />
            </Form.Item>
            <SpecificationSort
              data={specList ?? []}
              onSuccess={handleSortSpecList}
            />
          </Flex>
          <Flex vertical gap={16}>
            <Flex gap={8}>
              <Typography.Text className="text-description">
                规格图要求：宽高比1:1或3:4，格式JPG/JPEG/PNG，像素800*800px或者750*1000px以上，大小3M以内
              </Typography.Text>
              <ReferenceCommonPlatformImage
                type="specImages"
                form={form}
                updateFields="specList"
              />
            </Flex>
            <Flex vertical>
              <Flex>
                <Form.List name="specList">
                  {(fields) => {
                    return (
                      <Flex className="gap-x-base" wrap="wrap">
                        {fields.map((field, index) => (
                          <Flex key={field.key}>
                            <SpecificationInput
                              name={['specList']}
                              index={field.name}
                              onDelete={handleDeleteSpec}
                            />
                          </Flex>
                        ))}
                      </Flex>
                    );
                  }}
                </Form.List>
              </Flex>
              <Flex>
                <AddPlatformInfoSkuModal
                  title="添加商品规格"
                  tableId="1738995347744"
                  selectionType="checkbox"
                  disabledItems={rolloutSkuList?.map((item: any) => item.id)}
                  trigger={(onClick) => (
                    <Typography.Link
                      className="flex items-center gap-xxs"
                      onClick={onClick}
                    >
                      <PlusOutlined />
                      添加商品规格
                    </Typography.Link>
                  )}
                  onOk={handleAddGoodsSpec}
                />
              </Flex>
            </Flex>
          </Flex>
        </Flex>
      </Flex>
      <Flex vertical gap={8}>
        <Flex gap={4}>
          <Typography.Text>价格及库存</Typography.Text>
          <Typography.Text className="text-description">
            设置规格价格及库存等信息
          </Typography.Text>
        </Flex>
        <Form.List name="rolloutSkuList">
          {(fields) =>
            fields.length ? (
              <Table
                className="overflow-x-auto overflow-y-hidden"
                id="1744944799326"
                resizableHeader
                rowKey="key"
                columnsSetting={false}
                pagination={false}
                dataSource={fields}
                columns={columns}
              />
            ) : null
          }
        </Form.List>
      </Flex>
    </Flex>
  );
};

const useStyle = createStyles(({ css }) => {
  return {
    specDescription: css`
      .ant-form-item-control-input {
        min-height: unset;
      }
    `,
  };
});
