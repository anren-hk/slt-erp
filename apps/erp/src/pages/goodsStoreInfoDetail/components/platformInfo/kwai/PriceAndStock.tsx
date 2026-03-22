import {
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
  Switch,
  SysTooltip,
  Table,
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
import { getControlPriceRangeText } from '@/components/biz/commodityPriceControl/controlPriceDetailModal/utils';
import SpecificationCodeText from '../SpecificationCodeText';
import { ReferenceCommonPlatformImage } from '../ReferenceCommonPlatformImage';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import { createCostAuthColumn } from '@/utils/globalAuth';

export const PriceAndStock = () => {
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
          platformType: PlatformTypeEnum.快手,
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
              max: 99999,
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

                  if (Number(value) < 0.01 || Number(value) > 99999) {
                    return Promise.reject('售价为0.01～99999.00之间的值');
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
              max={99999}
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
            <Flex gap={16}>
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
                rules={[{ required: true, message: '请输入规格名' }]}
              >
                <Input maxLength={10} />
              </Form.Item>
              <Flex gap={4}>
                <Form.Item
                  name="skuPropAddPic"
                  initialValue
                  valuePropName="checked"
                >
                  <Switch />
                </Form.Item>
                <Typography.Text className="leading-8">
                  添加图片
                </Typography.Text>
                <Typography.Text className="leading-8 text-gold-6">
                  若要上传图片，所有规格值都需要上传
                </Typography.Text>
              </Flex>
            </Flex>
            <SpecificationSort
              data={specList ?? []}
              onSuccess={handleSortSpecList}
            />
          </Flex>
          <Flex vertical gap={16}>
            {skuPropAddPic ? (
              <Flex gap={8}>
                <Typography.Text className="text-description">
                  规格图要求：宽高比1:1，格式JPG/JPEG/PNG，建议像素800*800px，大小2M以内
                </Typography.Text>
                <ReferenceCommonPlatformImage
                  type="specImages"
                  form={form}
                  updateFields="specList"
                />
              </Flex>
            ) : null}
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
                label: '划线价',
                name: 'skuMarketPrice',
                wrapperCol: { span: 8 },
                extra:
                  '划线价必须大于当前所有SKU的最高价格且不超过此价格的10倍。应当真实、准确、有依据，否则会导致商品下架。建议为专柜价、吊牌价、正品零售价厂商指导价等。',
                rules: [
                  {
                    validator(_, value) {
                      if (isNil(value)) {
                        return Promise.resolve();
                      }

                      const priceList = rolloutSkuList
                        ?.filter((item: any) => !isNil(item.price))
                        .map((item: any) => Number(item.price));

                      const maxPrice = Math.max(...priceList);

                      if (Number(value) <= maxPrice) {
                        return Promise.reject('划线价必须大于规格最高价');
                      }

                      if (Number(value) > maxPrice * 10) {
                        return Promise.reject(
                          '划线价不可超过规格最高单价的10倍',
                        );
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
          ]}
        />
      </Flex>
    </Flex>
  );
};
