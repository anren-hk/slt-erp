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
  SysTooltip,
  Select,
  Table,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { BatchModify } from '../../BatchModify';
import {
  basicPlatformRolloutGoodsDataSkuExtra,
  type BasicPlatformRolloutGoodsDataSkuExtraDTO,
  type TaobaoSchemaDTO,
} from '@slt/services';
import { SpecificationInput } from './SpecificationInput';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FixedPriceInput } from './FixedPriceInput';
import { SpecificationSelect } from './SpecificationSelect';
import {
  buildSalePropAndSkuInfo,
  getRandomValue,
  isExistInSku,
  isImageSchemaById,
  isSupportCustomizableSaleProp,
} from './utils';
import { v4 as uuidv4 } from 'uuid';
import type { CommonRecord } from '@slt/base-utils';
import { SpecificationSort } from '../SpecificationSort';
import { isNil } from 'lodash-es';
import { AddPlatformInfoSkuModal } from '@/components/biz';
import { echoUploadImg, PlatformTypeEnum } from '@slt/utils';
import { usePlatformInfoContext } from '../../platformInfoContext';
import { cartesian, getDefaultValueBySku } from '../utils';
import { useRequest } from 'ahooks';
import { net } from '@slt/net';
import { useGoodsStoreInfoContext } from '../../../context';

import { SelectSales } from '../SelectSales';
import { useSalesInfoColumns } from './useSalesInfoColumns';
import { TBaoTMaoSalesAttributeDescModal } from '../taoBao/TBaoTMaoSalesAttributeDescModal';
import { ReferenceCommonPlatformImage } from '../ReferenceCommonPlatformImage';

interface Props {
  schemaList: TaobaoSchemaDTO[];
  skuConfig?: TaobaoSchemaDTO[];
  propImageConfig?: TaobaoSchemaDTO;
  salePropConfig?: TaobaoSchemaDTO[];
}

export const SalesInfo = (props: Props) => {
  const {
    schemaList,
    skuConfig,
    salePropConfig: salePropConfigProp,
    propImageConfig,
  } = props;

  const salePropConfig = useMemo(() => {
    return salePropConfigProp?.filter(
      (item) => !item.id.startsWith('in_prop_'),
    );
  }, [salePropConfigProp]);

  const {
    data: platformInfoData,
    noSkuData,
    saleAttributeScenario,
    setSaleAttributeScenario,
    skuNameCutOff,
  } = usePlatformInfoContext();
  const { isNoSku, isMultiplePlatformSku } = noSkuData;
  const { platformInfo } = useGoodsStoreInfoContext();

  const originalSkuIds = useMemo(() => {
    return platformInfo?.distributionSku?.map((item: any) => item.id) ?? [];
  }, [platformInfo]);

  const form = Form.useFormInstance();
  const sku = Form.useWatch('sku', form);
  const saleProp = Form.useWatch('saleProp', form);

  //销售属性
  const saleAttribute = Form.useWatch('saleAttribute', form);

  const skuQualityTip = useMemo(() => {
    return skuConfig
      ?.find((item) => item.id === 'sku_quality')
      ?.rules?.find((rule) => rule.name === 'tipRule')?.value;
  }, [skuConfig]);

  const skuBarcodeTips = useMemo(() => {
    return skuConfig
      ?.find((item) => item.id === 'sku_barcode')
      ?.rules?.filter((rule) => rule.name === 'tipRule')
      .map((item) => item.value);
  }, [skuConfig]);

  const skuPictureTip = useMemo(() => {
    return skuConfig
      ?.find((item) => item.id === 'skuPicture')
      ?.rules?.find((rule) => rule.name === 'tipRule')?.value;
  }, [skuConfig]);

  // 是否是多规格
  const isMultiSaleProp = (salePropConfig ?? []).length > 1;

  //带入平台销资资料所有规格
  const setAllPlatformSkuList = useCallback(
    async (newSalePropId = undefined) => {
      const { distributionSku = [] } = platformInfo ?? {};
      const newSalePropArr = newSalePropId
        ? salePropConfig?.filter((val) => val.id === newSalePropId)
        : salePropConfig;

      const { salePropId, salePropList, skuList, minPrice } =
        buildSalePropAndSkuInfo(
          newSalePropArr,
          distributionSku,
          platformInfoData,
          skuNameCutOff,
        );

      form.setFieldsValue({
        saleProp: {
          [newSalePropId ?? salePropId]: salePropList,
        },
        sku: skuList,
        outer_id: distributionSku[0]?.distributionSkuCode,
        price: minPrice,
      });
    },
    [form, platformInfo, platformInfoData, salePropConfig],
  );

  useEffect(() => {
    // 勾选单个规格时不自动处理销售规格
    if ((saleAttribute ?? []).length <= 1) {
      return;
    }

    const sku = form.getFieldValue('sku') ?? [];

    const reversedSalePropConfig = salePropConfig?.toReversed();

    const list =
      reversedSalePropConfig?.map(
        (item) =>
          saleProp?.[item.id]
            ?.filter((item: any) => item.value)
            .map((item: any) => item.id) ?? [],
      ) ?? [];

    const cartesianList = cartesian(list);
    const fields = reversedSalePropConfig?.map((item) => item.id) ?? [];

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
  }, [form, salePropConfig, saleProp]);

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

  // sku 分类 options
  const skuCategoryOptions = useMemo(() => {
    return skuConfig
      ?.find((item) => item.id === 'sku_quality')
      ?.options?.map((item) => ({
        label: item.displayName,
        value: item.value,
      }));
  }, [skuConfig]);

  const [skuExtraList, setSkuExtraList] = useState<
    BasicPlatformRolloutGoodsDataSkuExtraDTO[]
  >([]);

  const { runAsync: getSkuExtra } = useRequest(
    (ids: string[]) =>
      net.fetch(
        basicPlatformRolloutGoodsDataSkuExtra({
          platformType: PlatformTypeEnum.天猫,
          platformDistributionSkuIds: ids,
          /**暂时注释 */
          // platformDistributionSpuId: platformInfo?.id,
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
      if (
        !saleAttribute?.length &&
        isMultiplePlatformSku &&
        skuExtraList.length
      ) {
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

  // 单规格：添加商品规格
  const handleAddGoodsSaleProp = (id: string, data: any[]) => {
    const addSaleProp: any[] = [];
    const addSku: any[] = [];

    data.forEach((item: any) => {
      const randomValue = getRandomValue();
      const valueId = uuidv4();

      const { stock, price } = getDefaultValueBySku(item, platformInfoData);

      const { skuId, skuName, mainImageUrl } = item;

      addSaleProp.push({
        id: valueId,
        value: randomValue,
        label: skuName,
        img: mainImageUrl ? [echoUploadImg(mainImageUrl)] : undefined,
      });

      addSku.push({
        props: {
          [id]: valueId,
        },
        skuId,
        skuName,
        skuQuantity: stock,
        skuPrice: price,
      });
    });

    form.setFieldValue(
      ['saleProp', id],
      [...(saleProp?.[id] ?? []), ...addSaleProp],
    );

    form.setFieldValue('sku', [...(sku ?? []), ...addSku]);
  };

  // 多规格：添加规格值，无需选择 sku
  const handleAddSalePropValue = (id: string) => {
    const valueId = uuidv4();

    form.setFieldValue(['saleProp', id, saleProp?.[id]?.length ?? 0], {
      id: valueId,
    });

    if (saleAttributeScenario === 'scenario1') {
      const currentSku = form.getFieldValue('sku') || [];

      form.setFieldValue('sku', [
        ...currentSku,
        ...[
          {
            props: {
              [id]: valueId,
            },
          },
        ],
      ]);
    }
  };

  // 删除规格值
  const handleDeleteSaleProp = (id: string, valueId: string) => {
    if (isMultiSaleProp && saleProp?.[id]?.length === 1) {
      msgError('平台规格下至少添加一个规格值');
      return;
    }

    if (!isMultiSaleProp) {
      // 单规格：至少保留1个当前商品规格
      const isExistOriginalSku = sku
        ?.filter((item: any) => item.props?.[id] !== valueId)
        .some((item: any) => originalSkuIds.includes(item.skuId));

      if (!isExistOriginalSku) {
        msgError('至少保留1个当前商品规格');
        return;
      }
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
  const handleSortSaleProp = (id: string, data: any[]) => {
    form.setFieldValue(['saleProp', id], data);

    if (!isMultiSaleProp) {
      const skuList: any = [];

      data.forEach((item) => {
        const targetSku = sku?.find(
          (sku: any) =>
            salePropConfig?.[0]?.id &&
            sku.props?.[salePropConfig?.[0]?.id] === item.id,
        );

        if (targetSku) {
          skuList.push(targetSku);
        }
      });

      form.setFieldValue('sku', skuList);
    } else {
      //是多个销售规格，但只勾选了一个规格
      if (saleAttribute?.length === 1) {
        const dataOrderMap = new Map();
        data.forEach((item, index) => {
          dataOrderMap.set(item.id, index);
        });
        const targetSku = sku.toSorted((a, b) => {
          const skuDataIdA = a.props?.[id];
          const skuDataIdB = b.props?.[id];

          const orderA = dataOrderMap.get(skuDataIdA);
          const orderB = dataOrderMap.get(skuDataIdB);

          return orderA - orderB;
        });

        form.setFieldValue('sku', targetSku);
      }
    }
  };

  const handleBatchModify = (key: string, val: number) => {
    form.setFieldsValue({
      sku: sku?.map((item: any) => ({ ...item, [key]: val })),
    });
  };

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

  const { noSkuColumns, columns } = useSalesInfoColumns({
    form,
    sku,
    saleProp,
    salePropConfig,
    saleAttribute,
    saleAttributeScenario,
    skuExtraList,
    isMultiplePlatformSku,
    skuBarcodeTips,
    skuPictureTip,
    skuCategoryOptions,
    skuQualityTip,
    isExistControlPrice,
    handleBatchModify,
    platformInfoData,
    propImageConfig,
  });

  const handleSaleAttributeOnChange = useCallback(
    (currentCheckedValues: string[]) => {
      // 当销售规格全部取消勾选时
      if (!currentCheckedValues?.length) {
        setSaleAttributeScenario(null);

        if (!isMultiplePlatformSku) {
          //平台铺货资料为单规格时
          setAllPlatformSkuList();
        } else {
          form.setFieldsValue({
            sku: [{}],
            price: undefined,
          });
        }
        return;
      }

      if (!isMultiSaleProp) {
        setAllPlatformSkuList();
        return;
      }

      /**当前为多个销售规格属性的场景,类目有多个销售属性
       * 场景1: 只勾选了一个销售规格值不可自定义维护的销售属性，此时不需要自动带入通用铺货资料的 sku;
       * 场景2: 只勾选了一个销售规格值可自定义维护的销售属性，需要自动带入通用铺货资料的 sku；
       * 场景3: 选择2个销售属性
       * */
      if (isMultiSaleProp) {
        if (currentCheckedValues.length === 1) {
          // 只勾选了一个属性
          const isSupportCustomizable = isSupportCustomizableSaleProp(
            currentCheckedValues[0],
            schemaList,
          );

          if (!isSupportCustomizable) {
            // 场景1: 只勾选了一个销售规格值不可自定义维护的销售属性，此时不需要自动带入通用铺货资料的 sku

            setSaleAttributeScenario('scenario1');

            const uuid = uuidv4();

            form.setFieldsValue({
              saleProp: {
                [currentCheckedValues[0]]: [
                  {
                    id: uuid,
                  },
                ],
              },
              sku: [
                {
                  props: {
                    [currentCheckedValues[0]]: uuid,
                  },
                },
              ],
            });
          } else {
            // 场景2: 只勾选了一个销售规格值可自定义维护的销售属性，需要自动带入通用铺货资料的 sku
            setAllPlatformSkuList(currentCheckedValues[0]);
            setSaleAttributeScenario('scenario2');
          }
        } else if (currentCheckedValues.length === 2) {
          // 场景3: 刚好选择2个销售属性时,清除所有规格信息
          setSaleAttributeScenario('scenario3');
          const uuids = Array.from(
            { length: currentCheckedValues.length },
            () => uuidv4(),
          );

          const initialObj = {};
          currentCheckedValues.forEach((value, index) => {
            initialObj[value] = [
              {
                id: uuids[index],
              },
            ];
          });

          const props = {};
          currentCheckedValues.forEach((value, index) => {
            props[value] = uuids[index];
          });

          form.setFieldsValue({
            saleProp: initialObj,
            sku: [
              {
                props,
              },
            ],
          });
        }
      }
    },
    [
      form,
      isMultiSaleProp,
      isMultiplePlatformSku,
      schemaList,
      setAllPlatformSkuList,
      setSaleAttributeScenario,
    ],
  );

  const checkBoxOptions = useMemo(() => {
    return (
      salePropConfig?.map((item) => ({
        label: `${item.name}${
          isMultiSaleProp && isImageSchemaById(propImageConfig, item.id)
            ? '（支持上传规格图）'
            : ''
        }`,
        value: item.id,
      })) ?? []
    );
  }, [salePropConfig, isMultiSaleProp, propImageConfig]);

  return (
    <Flex vertical gap={12} className="mx-lg">
      <Flex vertical gap={8}>
        <Flex justify="space-between">
          {isNoSku ? (
            <Flex gap={4} align="center">
              <Typography.Text className="text-base">销售属性</Typography.Text>
              <Typography.Text className="text-[#eab308]">
                平台在当前类目下不支持添加销售属性，仅支持发布单品，如果平台资料存在多个规格，请选择其中1个规格进行维护
              </Typography.Text>
            </Flex>
          ) : (
            <Form.Item
              labelCol={{ flex: '60px' }}
              style={{ marginBottom: '0' }}
              label={
                <Typography.Text className="text-base">
                  销售属性
                </Typography.Text>
              }
              rules={[{ required: false }]}
              name="saleAttribute"
            >
              <SelectSales
                options={checkBoxOptions}
                onResetSku={handleSaleAttributeOnChange}
              />
            </Form.Item>
          )}

          <TBaoTMaoSalesAttributeDescModal />
        </Flex>
        <Flex vertical gap={8}>
          {(saleAttribute?.length
            ? salePropConfig?.filter((config) =>
                saleAttribute.includes(config.id),
              )
            : []
          )?.map((item) => {
            const showImage = isImageSchemaById(propImageConfig, item.id);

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
                  {showImage ? (
                    <Flex gap={8}>
                      <Typography.Text className="text-description">
                        规格图要求：宽高不超过10000px，格式JPG/JPEG/PNG，大小3M以内
                      </Typography.Text>
                      {saleAttribute?.length === 1 ? (
                        <ReferenceCommonPlatformImage
                          type="specImages"
                          form={form}
                          updateFields={['saleProp', item.id]}
                          specId={item.id}
                          skuField="sku"
                        />
                      ) : null}
                    </Flex>
                  ) : null}
                  <Flex vertical>
                    <Form.List
                      name={['saleProp', item.id]}
                      initialValue={[{ id: uuidv4() }]}
                    >
                      {(fields) => {
                        return (
                          <Flex className="gap-x-base" wrap="wrap">
                            {fields.map((field, index) => (
                              <Flex key={field.key}>
                                {isInput ? (
                                  <SpecificationInput
                                    showImage={showImage}
                                    name={['saleProp', item.id]}
                                    index={field.name}
                                    onDelete={(valueId) =>
                                      handleDeleteSaleProp(item.id, valueId)
                                    }
                                  />
                                ) : (
                                  <SpecificationSelect
                                    showImage={showImage}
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
                      {isMultiSaleProp &&
                      saleAttributeScenario !== 'scenario2' ? (
                        <Typography.Link
                          className="flex items-center gap-xxs"
                          onClick={() => handleAddSalePropValue(item.id)}
                        >
                          <PlusOutlined />
                          新增规格值
                        </Typography.Link>
                      ) : (
                        <AddPlatformInfoSkuModal
                          title="添加商品规格"
                          tableId="1738995347762"
                          selectionType="checkbox"
                          disabledItems={sku?.map((item: any) => item.skuId)}
                          trigger={(onClick) => (
                            <Typography.Link
                              className="flex items-center gap-xxs"
                              onClick={onClick}
                            >
                              <PlusOutlined />
                              添加商品规格
                            </Typography.Link>
                          )}
                          onOk={(data: any[]) =>
                            handleAddGoodsSaleProp(item.id, data)
                          }
                        />
                      )}
                    </Flex>
                  </Flex>
                </Flex>
              </Flex>
            );
          })}
        </Flex>
      </Flex>
      <Flex vertical gap={8}>
        <Flex gap={4}>
          <Typography.Text>销售规格</Typography.Text>
          <Typography.Text className="text-description">
            设置选择的规格价格等信息
          </Typography.Text>
        </Flex>
        <Form.List name="sku">
          {(fields) =>
            fields.length ? (
              <Table
                id="1736590641353"
                rowKey="skuId"
                className="overflow-x-auto overflow-y-hidden"
                resizableHeader
                columnsSetting={false}
                pagination={false}
                dataSource={fields}
                columns={isNoSku ? noSkuColumns : columns}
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
