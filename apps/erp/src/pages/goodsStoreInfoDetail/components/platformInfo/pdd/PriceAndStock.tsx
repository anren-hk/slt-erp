import {
  ConfigForm,
  Flex,
  Form,
  InputNumber,
  inputNumberProps,
  msgError,
  msgSuccess,
  PlusOutlined,
  PopoverFormItem,
  QuestionCircleOutlined,
  Select,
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
  pddRolloutInvokeGoodsSpec,
  type BasicPlatformRolloutGoodsDataSkuExtraDTO,
  type PddSchemaDTO,
} from '@slt/services';
import { echoUploadImg, PlatformTypeEnum } from '@slt/utils';
import { useRequest } from 'ahooks';
import { isNil } from 'lodash-es';
import { useEffect, useMemo, useState } from 'react';
import { useGoodsStoreInfoContext } from '../../../context';
import { BatchModify } from '../../BatchModify';
import { usePlatformInfoContext } from '../../platformInfoContext';
import { SpecificationSort } from '../SpecificationSort';
import { SpecificationInput } from './SpecificationInput';
import { DiscountSetting } from './DiscountSetting';
import { calculateSkuValue, getTwoPiecesDiscountConfig } from './utils';
import { useQuery } from '@slt/net-query';
import { getControlPriceRangeText } from '@/components/biz/commodityPriceControl/controlPriceDetailModal/utils';
import SpecificationCodeText from '../SpecificationCodeText';
import { ReferenceCommonPlatformImage } from '../ReferenceCommonPlatformImage';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import { createCostAuthColumn } from '@/utils/globalAuth';

interface Props {
  categoryLeafId?: string;
  schemaList?: PddSchemaDTO;
}

export const PriceAndStock = (props: Props) => {
  const { categoryLeafId, schemaList } = props;

  const { twoPiecesDiscountConfig } = useMemo(() => {
    return {
      twoPiecesDiscountConfig: getTwoPiecesDiscountConfig(
        schemaList?.twoPiecesDiscountRule,
      ),
    };
  }, [schemaList]);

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
    pddRolloutInvokeGoodsSpec({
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

  /**默认选择【版本】，如果返回的规格名中没有版本，则默认取返回的第一个规格名 */
  const defaultSkuNameInfo = useMemo(() => {
    if (dataSpec?.goodsSpecList?.length) {
      return (
        dataSpec?.goodsSpecList?.find(
          (spec) => spec.parentSpecName === '版本',
        ) || dataSpec?.goodsSpecList?.[0]
      );
    }
  }, [dataSpec]);

  const handleAddGoodsSpec = (skuList: any[]) => {
    form.setFieldValue('specList', [
      ...(specList ?? []),
      ...skuList.map((item: any) => ({
        id: item.skuId,
        label: item.skuName,
        img: item.mainImageUrl ? [echoUploadImg(item.mainImageUrl)] : undefined,
      })),
    ]);

    form.setFieldValue('rolloutSkuList', [
      ...(rolloutSkuList ?? []),
      ...skuList.map((sku) => {
        const { stock, price, extPrice } = calculateSkuValue(
          sku,
          platformInfoData,
        );

        return {
          id: sku.skuId,
          quantity: stock,
          price,
          extPrice,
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
          platformType: PlatformTypeEnum.拼多多,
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
      title: '拼单价',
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
              max: 10000000,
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
              ({ getFieldValue }) => ({
                validator: (_, value) => {
                  const extPrice = getFieldValue([
                    'rolloutSkuList',
                    index,
                    'extPrice',
                  ]);

                  if (isNil(value)) {
                    return Promise.reject('拼单价必填');
                  }

                  if (Number(value) < 0.01 || Number(value) > 10000000) {
                    return Promise.reject('价格为0.01～10000000.00之间的值');
                  }

                  if (
                    !isNil(extPrice) &&
                    Number(extPrice) - Number(value) < 1
                  ) {
                    return Promise.reject('拼单价至少比单买价低1元');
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
              }),
            ]}
          >
            <InputNumber
              placeholder="请输入"
              {...inputNumberProps.price}
              min={0.01}
              max={10000000}
            />
          </PopoverFormItem>
        );
      },
    },
    {
      title: '单买价',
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
              max: 10000000,
            }}
            handleSubmit={(val) => handleBatchModify('extPrice', val)}
          />
        );
      },
      key: 'extPrice',
      width: 120,
      render: (_: any, _record: any, index: number) => {
        const skuId = rolloutSkuList?.[index]?.id;

        const skuExtra = skuExtraList.find(
          (item) => item.platformDistributionSkuId === skuId,
        );

        const [min, max] = skuExtra?.priceControls ?? [];

        return (
          <PopoverFormItem
            name={[index, 'extPrice']}
            className="mb-0"
            rules={[
              {
                validator: (_, value) => {
                  if (isNil(value)) {
                    return Promise.reject('单买价必填');
                  }

                  if (Number(value) < 0.01 || Number(value) > 10000000) {
                    return Promise.reject('价格为0.01～10000000.00之间的值');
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
              max={10000000}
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
                  if (Number(value) < 0.01 || Number(value) > 8) {
                    return Promise.reject('重量为0.001～8.000之间的值');
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <InputNumber
              placeholder="请输入"
              {...inputNumberProps.weight}
              min={0.001}
              max={8} //最大根据类目返回（图书类目最大值为8kg, pxx接口未返）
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
                name="specInfo"
                required={false}
                initialValue={
                  defaultSkuNameInfo
                    ? {
                        value: defaultSkuNameInfo.parentSpecId,
                        label: defaultSkuNameInfo.parentSpecName,
                      }
                    : undefined
                }
                rules={[{ required: true, message: '请选择平台规格名' }]}
              >
                <Select
                  className="!w-[150px]"
                  labelInValue
                  options={dataSpec?.goodsSpecList.map((item) => ({
                    label: item.parentSpecName,
                    value: item.parentSpecId,
                  }))}
                />
              </Form.Item>
            </Flex>
            <SpecificationSort
              data={specList ?? []}
              onSuccess={handleSortSpecList}
            />
          </Flex>
          <Flex vertical gap={16}>
            <Flex gap={8}>
              <Typography.Text className="text-description">
                规格图要求：宽高比1:1，格式JPG/JPEG/PNG，宽高大于480px，大小3M以内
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
                        {fields.map((field) => (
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
              {categoryLeafId ? (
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
              ) : null}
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
                className="overflow-x-auto overflow-y-hidden"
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
                label: '商品参考价',
                name: 'marketPrice',
                required: true,
                wrapperCol: { span: 8 },
                rules: [
                  {
                    validator: (_, value) => {
                      if (isNil(value)) {
                        return Promise.reject('商品参考价必填');
                      }

                      const maxExtPrice = rolloutSkuList?.reduce(
                        (acc: number, curr: any) =>
                          Math.max(acc, Number(curr.extPrice)),
                        0,
                      );

                      if (Number(value) <= maxExtPrice) {
                        return Promise.reject('参考价应大于商品最大单买价');
                      }

                      if (Number(value) > maxExtPrice * 5) {
                        return Promise.reject(
                          '参考价不得高于最高规格单买价的5倍',
                        );
                      }

                      return Promise.resolve();
                    },
                  },
                ],
                extra:
                  '参考价即吊牌价、市场价，需高于商品单买价，并且不得超过单买价的5倍',
              },
              fieldProps: {
                ...inputNumberProps.price,
                min: 0.01,
                max: 10000000,
                placeholder: '应大于商品最大单买价',
              },
            },
            {
              formItemProps: {
                label: '满件折扣',
                name: 'twoPiecesDiscount',
                wrapperCol: { span: 8 },
                rules: [
                  twoPiecesDiscountConfig.required
                    ? { required: true, message: '满件折扣必填' }
                    : {},
                  {
                    type: 'number',
                    max: twoPiecesDiscountConfig.max,
                    min: twoPiecesDiscountConfig.min,
                    message: `折扣为${twoPiecesDiscountConfig.min}~${twoPiecesDiscountConfig.max}之间的值`,
                  },
                ],
              },
              renderFormItem: () => <DiscountSetting />,
            },
          ]}
        />
      </Flex>
    </Flex>
  );
};
