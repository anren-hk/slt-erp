import {
  Checkbox,
  ConfigForm,
  Flex,
  Form,
  Input,
  InputNumber,
  inputNumberProps,
  msgError,
  msgSuccess,
  PlusOutlined,
  PopoverFormItem,
  QuestionCircleOutlined,
  SysTooltip,
  Table,
  Tooltip,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { AddPlatformInfoSkuModal } from '@/components/biz';
import { net } from '@slt/net';
import {
  basicPlatformRolloutGoodsDataSkuExtra,
  type BasicPlatformRolloutGoodsDataSkuExtraDTO,
} from '@slt/services';
import { echoUploadImg, maxInputPrice, PlatformTypeEnum } from '@slt/utils';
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
import { getControlPriceRangeText } from '@/components/biz/commodityPriceControl/controlPriceDetailModal/utils';
import SpecificationCodeText from '../SpecificationCodeText';
import { ReferenceCommonPlatformImage } from '../ReferenceCommonPlatformImage';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import { createCostAuthColumn } from '@/utils/globalAuth';

export const PriceAndStock = () => {
  const { styles } = useStyle();

  const form = Form.useFormInstance();

  const { data: platformInfoData } = usePlatformInfoContext();
  const { platformInfo } = useGoodsStoreInfoContext();

  const { costVisible } = useCostAuthContext();

  const originalSkuIds = useMemo(() => {
    return platformInfo?.distributionSku?.map((item: any) => item.id) ?? [];
  }, [platformInfo]);

  const skuPropAddPic = Form.useWatch('skuPropAddPic', form);
  const skuPropName = Form.useWatch('skuPropName', form);
  const specList = Form.useWatch('specList', form);
  const rolloutSkuList = Form.useWatch('rolloutSkuList', form);

  const { maxPrice, minPrice, quantityCount } = useMemo(() => {
    const priceList: number[] =
      rolloutSkuList
        ?.filter((item: any) => !isNil(item.price))
        .map((item: any) => Number(item.price)) ?? [];

    const quantityList: number[] =
      rolloutSkuList
        ?.filter((item: any) => !isNil(item.quantity))
        .map((item: any) => Number(item.quantity)) ?? [];

    return {
      maxPrice: priceList.length ? Math.max(...priceList) : undefined,
      minPrice: priceList.length ? Math.min(...priceList) : undefined,
      quantityCount: quantityList.length
        ? quantityList.reduce((acc, curr) => acc + curr, 0)
        : undefined,
    };
  }, [rolloutSkuList]);

  useEffect(() => {
    form.setFieldsValue({
      price: minPrice,
      quantity: quantityCount,
    });
  }, [form, minPrice, quantityCount]);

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
          platformType: PlatformTypeEnum.有赞,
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
      title: skuPropName,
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
              max: 9999999,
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

                  if (Number(value) < 0 || Number(value) > 9999999) {
                    return Promise.reject('库存为0～9999999之间的值');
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
              max={9999999}
            />
          </PopoverFormItem>
        );
      },
    },
    {
      title: '价格',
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
              max: 9999999,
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
                    return Promise.reject('价格必填');
                  }

                  if (Number(value) < 0.01 || Number(value) > 9999999) {
                    return Promise.reject('价格为0.01～9999999.00之间的值');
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
              min={0.01}
              max={9999999}
            />
          </PopoverFormItem>
        );
      },
    },
    {
      title: '重量',
      titleRender: (text: string) => {
        return (
          <Flex gap={4}>
            {text}（kg）
            <Tooltip
              title={
                <>
                  如果铺货的时候使用了【按重量】计费的运费模板，则“商品重量”字段必填，否则会导致铺货失败
                </>
              }
            >
              <QuestionCircleOutlined />
            </Tooltip>
          </Flex>
        );
      },
      key: 'weight',
      width: 120,
      render: (_: any, _record: any, index: number) => {
        return (
          <PopoverFormItem
            name={[index, 'weight']}
            className="mb-0"
            rules={[
              {
                validator: (_, value) => {
                  return Promise.resolve();
                },
              },
            ]}
          >
            <InputNumber
              placeholder="请输入"
              {...inputNumberProps.weight}
              min={0.001}
              max={10000.0}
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
              name="skuPropName"
              initialValue="规格"
              required={false}
              rules={[{ required: true, message: '规格名必填' }]}
            >
              <Input maxLength={4} />
            </Form.Item>
            <SpecificationSort
              data={specList ?? []}
              onSuccess={handleSortSpecList}
            />
          </Flex>
          <Flex vertical gap={16}>
            <Flex gap={16} align="center" className={styles.specDescription}>
              <Form.Item
                name="skuPropAddPic"
                valuePropName="checked"
                initialValue
                className="mb-0"
              >
                <Checkbox>添加规格图片</Checkbox>
              </Form.Item>
              {skuPropAddPic ? (
                <>
                  <Form.Item
                    name="skuPictureDisplayConfig"
                    valuePropName="checked"
                    initialValue
                    className="mb-0"
                  >
                    <Checkbox>规格图片展示在商详页和规格选择页</Checkbox>
                  </Form.Item>
                  <Typography.Text className="text-description">
                    规格图要求：格式JPG/PNG，建议尺寸800*800px，大小10M以内
                  </Typography.Text>
                  <ReferenceCommonPlatformImage
                    type="specImages"
                    form={form}
                    updateFields="specList"
                  />
                </>
              ) : null}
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
                              showImage={skuPropAddPic}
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
                id="1736590641353"
                rowKey="key"
                resizableHeader
                columnsSetting={false}
                pagination={false}
                dataSource={fields}
                columns={columns}
              />
            ) : null
          }
        </Form.List>
      </Flex>
      <Flex className="mt-xs w-full">
        <ConfigForm
          className="w-full"
          proportion={1}
          list={[
            {
              type: 'inputNumber',
              formItemProps: {
                label: '价格',
                name: 'price',
                required: true,
                wrapperCol: { span: 8 },
                rules: [{ required: true, message: '价格必填' }],
              },
              fieldProps: {
                disabled: true,
              },
            },
            {
              type: 'inputNumber',
              formItemProps: {
                label: '划线价',
                name: 'origin',
                wrapperCol: { span: 8 },
                rules: [
                  {
                    validator(_, value) {
                      if (isNil(value)) {
                        return Promise.resolve();
                      }

                      if (maxPrice && Number(value) <= maxPrice) {
                        return Promise.reject('划线价必须大于规格的最高价');
                      }

                      return Promise.resolve();
                    },
                  },
                ],
              },
              fieldProps: {
                ...inputNumberProps.price,
                max: maxInputPrice,
                placeholder: '需大于单价',
              },
            },
            {
              type: 'inputNumber',
              formItemProps: {
                label: '库存',
                name: 'quantity',
                required: true,
                wrapperCol: { span: 8 },
                rules: [{ required: true, message: '库存必填' }],
                extra: (
                  <Form.Item
                    name="hideStock"
                    valuePropName="checked"
                    className="mb-0"
                    initialValue
                  >
                    <Checkbox>商品详情、购物车不显示剩余件数</Checkbox>
                  </Form.Item>
                ),
              },
              fieldProps: {
                disabled: true,
              },
            },
            {
              type: 'radio',
              formItemProps: {
                label: '会员折扣',
                name: 'joinLevelDiscount',
                initialValue: 1,
              },
              fieldProps: {
                options: [
                  { label: '参与', value: 1 },
                  { label: '不参与', value: 0 },
                ],
              },
            },
          ]}
        />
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
