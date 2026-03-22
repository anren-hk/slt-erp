import {
  ConfigForm,
  Flex,
  Form,
  Input,
  msgError,
  msgSuccess,
  PlusOutlined,
  Table,
  Typography,
} from '@slt/base-ui';
import {
  basicPlatformRolloutGoodsDataSkuExtra,
  type BasicPlatformRolloutGoodsDataSkuExtraDTO,
  type TaobaoSchemaDTO,
} from '@slt/services';
import { SpecificationInput } from './SpecificationInput';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { SpecificationSelect } from './SpecificationSelect';
import { getDarwinSkuConfigBySchema, isExistInSku } from './utils';
import { v4 as uuidv4 } from 'uuid';
import type { CommonRecord } from '@slt/base-utils';
import { SpecificationSort } from '../SpecificationSort';
import { isNil } from 'lodash-es';
import { PlatformTypeEnum } from '@slt/utils';
import { usePlatformInfoContext } from '../../platformInfoContext';
import { cartesian } from '../utils';
import { useRequest } from 'ahooks';
import { net } from '@slt/net';
import { SpecificationNoteInput } from './SpecificationNoteInput';
import { SpecificationSetting } from './specificationSetting/SpecificationSetting';
import { FixedPriceInput } from './FixedPriceInput';
import { useSalesInfoColumns } from './useSalesInfoColumns';
import type { TmallDarwinSkuFormValues } from './type';
import { SelectSales } from '../SelectSales';

interface Props {
  schemaList: TaobaoSchemaDTO[];
}

export const DarwinSkuSalesInfo = (props: Props) => {
  const { schemaList } = props;

  const { salePropConfig: salePropConfigProp, skuConfig } = useMemo(
    () => getDarwinSkuConfigBySchema(schemaList),
    [schemaList],
  );

  const skuPictureTip = useMemo(() => {
    return skuConfig
      ?.find((item) => item.id === 'skuPicture')
      ?.rules?.find((rule) => rule.name === 'tipRule')?.value;
  }, [skuConfig]);

  const salePropConfig = useMemo(() => {
    return (
      salePropConfigProp?.filter((item) => !item.id.startsWith('in_prop_')) ??
      []
    );
  }, [salePropConfigProp]);

  const { data: platformInfoData } = usePlatformInfoContext();

  const form = Form.useFormInstance();
  const sku = Form.useWatch('sku', form);
  // 动态挂载的，所以需要 preserve
  const saleProp = Form.useWatch('saleProp', {
    form,
    preserve: true,
  });
  const productList = Form.useWatch('productList', form);
  const productSpec = Form.useWatch('productSpec', form);
  const categoryList = Form.useWatch('categoryList', form);
  const saleAttribute = Form.useWatch('saleAttribute', form);

  // 处理笛卡尔数据
  useEffect(() => {
    const sku = form.getFieldValue('sku') ?? [];

    const reversedSalePropConfig = salePropConfig?.toReversed();

    const list =
      reversedSalePropConfig?.map(
        (item) =>
          saleProp?.[item.id]
            ?.filter((item: any) => item.value)
            .map((item: any) => item.id) ?? [],
      ) ?? [];

    const productSpecIds = productSpec?.map((item: any) => item.uid) ?? [];

    const cartesianList = cartesian([productSpecIds, ...list]);
    const saleFields = reversedSalePropConfig?.map((item) => item.id) ?? [];
    const fields = ['productSpec', ...saleFields];

    const hasSameContent =
      cartesianList.length === sku.length &&
      cartesianList.every((item) => isExistInSku(sku, fields, item));

    const hasSameOrder = (sku as any[]).every((item, index) => {
      const targetCartesian = cartesianList[index] || [];

      return isExistInSku([item], fields, targetCartesian);
    });

    if (cartesianList.length && (!hasSameContent || !hasSameOrder)) {
      const newSku = cartesianList.map((ids) => {
        if (isExistInSku(sku, fields, ids)) {
          return sku.find((item: any) => isExistInSku([item], fields, ids));
        }

        return {
          props: ids
            .filter((id) => id)
            .reduce((acc, id, index) => {
              acc[fields[index]] = id;
              return acc;
            }, {} as CommonRecord),
        };
      });

      form.setFieldValue('sku', newSku);
    }
  }, [form, salePropConfig, saleProp, productSpec]);

  // 计算总库存
  const quantity = useMemo(() => {
    return sku?.reduce(
      (acc: number, item: any) =>
        acc + (item.skuQuantity ? Number(item.skuQuantity) : 0),
      0,
    );
  }, [sku]);

  useEffect(() => {
    form.setFieldValue('quantity', quantity);
  }, [form, quantity]);

  const skuPriceList = useMemo(() => {
    return (
      sku
        ?.filter((item: any) => !isNil(item.skuPrice))
        .map((item: any) => Number(item.skuPrice)) ?? []
    );
  }, [sku]);

  useEffect(() => {
    if (skuPriceList.length) {
      const minPrice = Math.min(...skuPriceList);
      form.setFieldValue('price', minPrice);
    }
  }, [form, skuPriceList]);

  const [skuExtraList, setSkuExtraList] = useState<
    BasicPlatformRolloutGoodsDataSkuExtraDTO[]
  >([]);

  const { runAsync: getSkuExtra } = useRequest(
    (ids: string[]) =>
      net.fetch(
        basicPlatformRolloutGoodsDataSkuExtra({
          platformType: PlatformTypeEnum.天猫,
          platformDistributionSkuIds: ids,
        }),
      ),
    {
      manual: true,
    },
  );

  useEffect(() => {
    if (sku?.length) {
      const skuIds = sku
        .map((item: any) => item.skuId)
        ?.filter(
          (skuId: string) =>
            skuId &&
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

      //商家编码默认取规格编码
      if (!saleAttribute?.length && skuExtraList.length) {
        form.setFieldsValue({
          outer_id: skuExtraList.find(
            (item) => item.platformDistributionSkuId === sku[0]?.skuId,
          )?.platformDistributionSkuCode,
        });
      }
    }
  }, [getSkuExtra, sku]);

  const isExistControlPrice = useMemo(() => {
    return skuExtraList
      .filter((item) =>
        sku?.some((sku: any) => sku.skuId === item.platformDistributionSkuId),
      )
      .some((item) => item.priceControls?.length);
  }, [sku, skuExtraList]);

  // 目前场景下，添加规格值，无需选择 sku
  const handleAddSalePropValue = (id: string) => {
    const valueId = uuidv4();

    form.setFieldValue(['saleProp', id, saleProp?.[id]?.length ?? 0], {
      id: valueId,
    });
  };

  // 删除规格值
  const handleDeleteSaleProp = (id: string, valueId: string) => {
    if (saleProp?.[id]?.length === 1) {
      msgError('平台规格下至少添加一个规格值');
      return;
    }

    form.setFieldValue(
      ['saleProp', id],
      saleProp?.[id]?.filter((item: any) => item.id !== valueId),
    );

    form.setFieldValue(
      ['sku'],
      sku?.filter((item: any) => item.props?.[id] !== valueId),
    );

    msgSuccess('删除成功');
  };

  // 排序规格值
  const handleSortSaleProp = (id: string, data: { id: string }[]) => {
    const targetSaleProp = saleProp?.[id];
    const sortData = data.map((item) =>
      targetSaleProp?.find((i: any) => i.id === item.id),
    );

    form.setFieldValue(['saleProp', id], sortData);
  };

  const handleBatchModify = (key: string, val: number) => {
    form.setFieldsValue({
      sku: sku?.map((item: any) => ({ ...item, [key]: val })),
    });
  };

  // 排序产品规格值
  const handleSortProductSpec = (data: { id: string }[]) => {
    const sortData = data.map((item) =>
      productSpec?.find((i: any) => i.uid === item.id),
    );

    form.setFieldValue(['productSpec'], sortData);
  };

  const { darwinSkuColumns } = useSalesInfoColumns({
    form,
    sku: sku,
    productSpec,
    saleProp,
    salePropConfig,
    saleAttribute,
    skuExtraList,
    isExistControlPrice,
    skuPictureTip,
    handleBatchModify,
    platformInfoData,
  });

  const checkBoxOptions = useMemo(() => {
    return (
      salePropConfig?.map((item) => ({
        label: item.name,
        value: item.id,
      })) ?? []
    );
  }, [salePropConfig]);

  const handleSaleAttributeOnChange = useCallback(
    (currentCheckedValues: string[]) => {
      // 修改销售属性时
      // 清空规格图
      form.setFieldValue(
        'productSpec',
        productSpec.map((item: any) => ({ ...item, img: [] })),
      );
      // 设置选中销售属性
      form.setFieldValue('saleAttribute', currentCheckedValues);

      form.setFieldValue(
        'saleProp',
        Object.entries(saleProp ?? {}).reduce(
          (acc: CommonRecord, [id, values]) => {
            if (currentCheckedValues.includes(id)) {
              acc[id] = values;
            }

            return acc;
          },
          {} as CommonRecord,
        ),
      );

      form.setFieldValue(
        'sku',
        sku.map((item: any) => ({
          ...item,
          props: { productSpec: item.productSpec },
        })),
      );
    },
    [form, productSpec, saleProp, sku],
  );

  const handleSpecificationSettingOk = (
    data: TmallDarwinSkuFormValues['productSpec'],
  ) => {
    form.setFieldValue('productSpec', data);
  };

  return (
    <Flex vertical gap={12} className="mx-lg">
      <Flex vertical gap={8}>
        <Typography.Text>规格信息</Typography.Text>
        <Flex vertical className="w-full bg-fill-quaternary p-sm">
          <Flex justify="space-between">
            <Form.Item
              labelCol={{ flex: '50px' }}
              label={
                <Typography.Text className="text-base font-strong">
                  规格名
                </Typography.Text>
              }
            >
              <Input disabled value="分册名" />
            </Form.Item>
            <SpecificationSort
              data={
                productSpec?.map((item: { name: string; uid: string }) => ({
                  id: item.uid,
                  label: item.name,
                })) ?? []
              }
              onSuccess={handleSortProductSpec}
            />
          </Flex>
          <Flex vertical gap={16}>
            <Typography.Text className="text-description">
              规格图要求：宽高不超过10000px，格式JPG/JPEG/PNG，大小3M以内
            </Typography.Text>
            <Flex vertical>
              <Form.List name={['productSpec']}>
                {(fields) => {
                  return (
                    <Flex className="gap-x-base" wrap="wrap">
                      {fields.map((field) => (
                        <Flex key={field.key}>
                          <SpecificationNoteInput index={field.name} />
                        </Flex>
                      ))}
                    </Flex>
                  );
                }}
              </Form.List>
            </Flex>
          </Flex>
        </Flex>
      </Flex>
      <Flex vertical gap={8}>
        <Flex gap={8} align="center">
          <Typography.Text>销售属性</Typography.Text>
          <Form.Item
            style={{ marginBottom: '0' }}
            rules={[{ required: false }]}
            name="saleAttribute"
          >
            <SelectSales
              options={checkBoxOptions}
              onResetSku={handleSaleAttributeOnChange}
            />
          </Form.Item>
        </Flex>
        <Flex vertical gap={8}>
          {(saleAttribute?.length
            ? salePropConfig?.filter((config) =>
                saleAttribute.includes(config.id),
              )
            : []
          )?.map((item) => {
            const options =
              item.options
                ?.map((item) => ({
                  label: item.displayName,
                  value: item.value,
                }))
                .filter((item) => item.value !== '-1') ?? [];

            const isInput = item.type === 'INPUT' || options.length === 0;

            /**
             * 是否为可输入的下拉框
             */
            const canInput =
              !isInput &&
              salePropConfigProp?.some((val) => val.id === `in_${item.id}`);

            return (
              <Flex
                vertical
                className="w-full bg-fill-quaternary p-sm"
                key={item.id}
              >
                <Flex justify="space-between">
                  <Form.Item
                    labelCol={{ flex: '50px' }}
                    label={
                      <Typography.Text className="text-base font-strong">
                        规格名
                      </Typography.Text>
                    }
                  >
                    <Input disabled value={item.name} />
                  </Form.Item>
                  <SpecificationSort
                    data={saleProp?.[item.id] ?? []}
                    onSuccess={(data) => handleSortSaleProp(item.id, data)}
                  />
                </Flex>
                <Flex vertical gap={16}>
                  <Flex vertical>
                    <Form.List
                      name={['saleProp', item.id]}
                      initialValue={[{ id: uuidv4() }]}
                    >
                      {(fields) => {
                        return (
                          <Flex className="gap-x-base" wrap="wrap">
                            {fields.map((field) => (
                              <Flex key={field.key}>
                                {isInput ? (
                                  <SpecificationInput
                                    name={['saleProp', item.id]}
                                    index={field.name}
                                    onDelete={(valueId) =>
                                      handleDeleteSaleProp(item.id, valueId)
                                    }
                                  />
                                ) : (
                                  <SpecificationSelect
                                    name={['saleProp', item.id]}
                                    index={field.name}
                                    options={options}
                                    canInput={canInput}
                                    onDelete={(valueId) =>
                                      handleDeleteSaleProp(item.id, valueId)
                                    }
                                  />
                                )}
                              </Flex>
                            ))}
                          </Flex>
                        );
                      }}
                    </Form.List>
                    <Flex>
                      <Typography.Link
                        className="flex items-center gap-xxs"
                        onClick={() => handleAddSalePropValue(item.id)}
                      >
                        <PlusOutlined />
                        新增规格值
                      </Typography.Link>
                    </Flex>
                  </Flex>
                </Flex>
              </Flex>
            );
          })}
        </Flex>
      </Flex>
      <Flex vertical gap={8}>
        <Flex justify="space-between">
          <Flex gap={4}>
            <Typography.Text>销售规格</Typography.Text>
            <Typography.Text className="text-description">
              设置选择的规格价格等信息
            </Typography.Text>
          </Flex>
          <SpecificationSetting
            categoryId={categoryList?.at(-1)?.value}
            data={productList}
            productSpec={productSpec}
            onSuccess={handleSpecificationSettingOk}
          />
        </Flex>
        <Form.List name="sku">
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
                columns={darwinSkuColumns}
              />
            ) : null
          }
        </Form.List>
        <Flex className="mt-xs w-full">
          <ConfigForm
            className="w-full"
            proportion={1}
            list={[
              {
                formItemProps: {
                  label: '一口价',
                  name: 'price',
                  required: true,
                  rules: [
                    () => ({
                      validator(_, value) {
                        if (isNil(value)) {
                          return Promise.reject(new Error('一口价必填'));
                        }

                        const isExistSku = sku?.some(
                          (item: any) => Number(item.skuPrice) === value,
                        );

                        if (!isExistSku) {
                          return Promise.reject(
                            new Error(
                              '商品"一口价"必须与"商品销售规格"列表里有库存的sku其中之一保持一致',
                            ),
                          );
                        }

                        return Promise.resolve();
                      },
                    }),
                  ],
                  wrapperCol: { span: 12 },
                },
                renderFormItem: () => {
                  return <FixedPriceInput />;
                },
              },
              {
                type: 'input',
                formItemProps: {
                  label: '总库存',
                  name: 'quantity',
                  required: true,
                  wrapperCol: { span: 12 },
                  extra:
                    '此处是商品所有销售规格总库存数量，若需修改请在销售规格表格内修改对应库存',
                },
                fieldProps: {
                  disabled: true,
                },
              },
              {
                type: 'input',
                formItemProps: {
                  label: '商家编码',
                  name: 'outer_id',
                  wrapperCol: { span: 12 },
                },
                fieldProps: {
                  showCount: true,
                  maxLength: 64,
                  disabled: !saleAttribute?.length,
                },
              },
            ]}
          />
        </Flex>
      </Flex>
    </Flex>
  );
};
