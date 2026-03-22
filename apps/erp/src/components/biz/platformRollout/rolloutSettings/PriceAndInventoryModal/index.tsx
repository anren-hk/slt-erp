import { PriceInput } from '@/pages/storeSettingsDetail/components/PriceInput';
import {
  Button,
  Col,
  Condition,
  ConfigForm,
  EditableTable,
  Flex,
  Form,
  InputNumber,
  Modal,
  msgError,
  Radio,
  Row,
  Select,
  Table,
  type EditableTableRef,
} from '@slt/base-ui';
import { CalculatePriceInput, type CalculatePriceInputRef } from '@slt/biz-ui';
import {
  basicPlatformRolloutInfoPreview,
  PlatformRolloutWayEnum,
} from '@slt/services';

import {
  forwardRef,
  Fragment,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useColumns } from './useColumns';
import { usePlatformRolloutModalContext } from '../../contexts';
import { useUpdateEffect } from 'ahooks';
import { PlatformTypeEnum } from '@slt/utils';
import { useQuery } from '@slt/net-query';
import { cloneDeep, isEmpty, isNil } from 'lodash-es';

enum KucunInputMaxEnum {
  '淘宝' = 1000000,
  '天猫' = 1000000,
  '京东' = 999999999,
  '拼多多' = 9999999,
  '抖音' = 10000000,
  '快手' = 9999999,
  '有赞' = 9999999,
  '小红书' = 100000,
  '视频号小店' = 10000000,
}

enum PriceTypeTitleEnum {
  '淘宝' = '价格',
  '天猫' = '价格',
  '京东' = '京东价',
  '拼多多' = '拼单价',
  '抖音' = '售价',
  '快手' = '价格',
  '有赞' = '价格',
  '小红书' = '价格',
  '视频号小店' = '售卖价',
}

enum PddPriceTypeEnum {
  '拼单价' = 1,
  '单买价' = 2,
}

const basePriceOptions = [
  {
    label: '固定金额',
    value: 5,
  },
  {
    label: '定价',
    value: 7,
  },
  {
    label: '标准售价',
    value: 1,
  },

  {
    label: '最低售价',
    value: 4,
  },
];

export interface InventoryAndPriceDataItem {
  key: string;
  _parentId: number;
  standardPrice: string;
  quantity: string | number;
  [key: string]: any;
}

type PriceConfig = {
  basicPrice: number;
  operator?: number;
  percentage?: number;
  fixedValue?: number;
};

// 公共价格计算
const calculatePrice = (
  baseValue: number | null,
  config: PriceConfig,
  priceTakeValue?: number,
) => {
  let result = baseValue;

  // 价格计算
  if (config.basicPrice !== 5) {
    if (config.operator === 1) {
      result =
        (result * (config.percentage || 0)) / 100 + (config?.fixedValue || 0);
    } else if (config.operator === 2) {
      result =
        (result * (config.percentage || 0)) / 100 - (config?.fixedValue || 0);
    }
    //固定值
  } else if (config.basicPrice === 5) {
    result = config.fixedValue || 0;
  }

  // 价格取值
  switch (priceTakeValue) {
    case 1:
      result = Number(result.toFixed(1));
      break;
    case 2:
      result = Number(result.toFixed(2));
      break;
    case 3:
      result = Math.round(result);
      break;
  }

  return result;
};

// 获取基础价格
const getBasePrice = (
  item: InventoryAndPriceDataItem,
  priceType: PriceConfig,
) => {
  switch (priceType.basicPrice) {
    case 1: // 标准售价
      return Number(item.standardPrice) || null;
    case 2: // 基础分销价
      return Number(item.basicDistributionPrice) || null;
    case 3: // 成本价
      return Number(item.costPrice) || null;
    case 4: // 最低售价
      return Number(item.lowestPrice) || null;
    case 6: // 分销价
      return Number(item.costPrice) || null;
    case 7: // 定价
      return Number(item.pricingPrice) || null;
    default:
      return 0;
  }
};

const PriceAndInventoryModal = forwardRef(
  (
    props: {
      children: (showModal: () => void) => React.ReactNode;
      rolloutWay?: PlatformRolloutWayEnum;
      targetIds?: string[];
      onSubmit?: () => Promise<void>;
      platformType?: number;
    },
    ref,
  ) => {
    const {
      children,
      rolloutWay,
      targetIds,
      onSubmit = async () => {},
      okText = '确定',
      platformType,
    } = props;
    const dataSourceRef = useRef<InventoryAndPriceDataItem[]>([]);

    const [initialDataSource, setInitialDataSource] = useState<
      InventoryAndPriceDataItem[]
    >([]);
    const [resultDataSource, setResultDataSource] = useState<
      InventoryAndPriceDataItem[]
    >([]);
    const editableTableRef = useRef<EditableTableRef | null>(null);

    const [form] = Form.useForm<any>();

    const [modalOpen, setModalOpen] = useState(false);

    const { editPriceSource } = usePlatformRolloutModalContext();

    const { data: skuPreViewData, isLoading } = useQuery(
      basicPlatformRolloutInfoPreview({
        rolloutWay,
        platformType: Number(platformType),
        targetIds: targetIds,
      }),
      {
        queryOptions: {
          enabled: modalOpen && !!platformType && !!targetIds?.length,
        },
      },
    );

    const currentPriceType = Form.useWatch('priceType', form);

    const isShowPriceTakeValue = useMemo(() => {
      return currentPriceType?.basicPrice !== 5;
    }, [currentPriceType]);

    useEffect(() => {
      if (isNil(currentPriceType)) {
        return;
      }

      if (currentPriceType?.basicPrice === 5) {
        form.setFieldsValue({
          priceType: {
            ...currentPriceType,
            fixedValue: undefined,
          },
        });
      } else {
        form.setFieldsValue({
          priceType: {
            ...currentPriceType,
            fixedValue: 0,
          },
        });
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentPriceType?.basicPrice, form]);

    const closeModal = useCallback(() => {
      // 还原数据
      setDataSource(initialDataSource);
      setModalOpen(false);
    }, [initialDataSource]);

    const isFenXiao = useMemo(() => {
      return (
        rolloutWay === PlatformRolloutWayEnum['分销商品管理'] ||
        rolloutWay === PlatformRolloutWayEnum['选品市场商品卡片'] ||
        rolloutWay === PlatformRolloutWayEnum['选品市场商品详情'] ||
        rolloutWay === PlatformRolloutWayEnum['选品市场分销商城'] ||
        rolloutWay === PlatformRolloutWayEnum['选品市场待选品库']
      );
    }, [rolloutWay]);

    const priceOptions = useMemo(() => {
      if (isFenXiao) {
        return [
          ...basePriceOptions,
          {
            label: '分销价',
            value: 6,
          },
        ];
      }
      return [
        ...basePriceOptions,
        {
          label: '基础分销价',
          value: 2,
        },
        {
          label: '成本价',
          value: 3,
        },
      ];
    }, [isFenXiao]);

    const kucunInputMax = useMemo(() => {
      const platformKey = PlatformTypeEnum[
        platformType as keyof typeof PlatformTypeEnum
      ] as unknown as keyof typeof KucunInputMaxEnum;

      return KucunInputMaxEnum[platformKey];
    }, [platformType]);

    const [dataSource, setDataSource] = useState<InventoryAndPriceDataItem[]>(
      [],
    );

    const isTmTaobao = useMemo(
      () =>
        Number(platformType) === PlatformTypeEnum['天猫'] ||
        Number(platformType) === PlatformTypeEnum['淘宝'],
      [platformType],
    );

    useEffect(() => {
      dataSourceRef.current = dataSource;
    }, [dataSource, isTmTaobao]);

    const columns = useColumns({
      type: platformType,
      dataSource,
      kucunInputMax,
      isFenXiao,
      dataSourceRef,
    });

    const showModal = useCallback(() => {
      setModalOpen(true);
    }, []);

    useImperativeHandle(ref, () => ({
      getDataSource: () => resultDataSource,
    }));
    const isPdd = useMemo(
      () => Number(platformType) === PlatformTypeEnum['拼多多'],
      [platformType],
    );

    const formSubmit = useCallback(
      async (values: any) => {
        const { priceType, kucun, priceTakeValue, pddPriceType } = values;

        setDataSource((prev) => {
          const newDataSource = [...prev].map((item) => {
            const basePrice = getBasePrice(item, priceType);
            const calculatedPrice = calculatePrice(
              basePrice,
              priceType,
              priceTakeValue,
            );
            let price = {};

            if (
              priceType.basicPrice !== 5
                ? !isNil(basePrice) && !isNil(priceType.fixedValue)
                : !isNil(priceType.fixedValue)
            ) {
              if (isPdd) {
                price =
                  pddPriceType === PddPriceTypeEnum.单买价
                    ? { platformSkuPriceField: calculatedPrice }
                    : { price: calculatedPrice };
              } else {
                price = { price: calculatedPrice };
              }
            }

            return {
              ...item,
              ...price,
              quantity: kucun ?? item.quantity,
            };
          });

          // 天猫/淘宝平台特殊处理
          if (isTmTaobao) {
            const groupMap = new Map<number, InventoryAndPriceDataItem[]>();

            newDataSource.forEach((item) => {
              const groupId = item._parentId;
              if (!groupMap.has(groupId)) {
                groupMap.set(groupId, []);
              }

              groupMap.get(groupId)?.push(item);
            });

            // 更新每组的最低价格
            groupMap.forEach((groupItems) => {
              const prices = groupItems
                .map((item) => Number(item.price))
                .filter((price) => !isNaN(price));

              if (prices.length > 0) {
                const minPrice = Math.min(...prices);
                groupItems.forEach((item) => {
                  item.platformPriceField = minPrice;
                });
              }
            });
          }

          return newDataSource;
        });
      },
      [isPdd, isTmTaobao],
    );

    const handleSave = useCallback(
      (row: any, list: any[], changed: any) => {
        let newList = [...list];

        if (isTmTaobao && changed.price !== undefined) {
          const groupItems = newList.filter(
            (item) => item._parentId === row._parentId,
          );

          const groupMinPrice = Math.min(
            ...groupItems.map((item) => Number(item.price)),
          );

          // 更新组内所有商品的 platformPriceField
          newList = newList.map((item) =>
            item._parentId === row._parentId
              ? { ...item, platformPriceField: groupMinPrice }
              : item,
          );
        }

        setDataSource(newList);
      },
      [isTmTaobao],
    );

    useEffect(() => {
      if ((skuPreViewData?.infos ?? []).length) {
        setDataSource(() => {
          const transformedData = skuPreViewData?.infos?.map((item) => {
            const newItem = { ...item };

            const { skus, code, id, image, name, ...values } = newItem;

            return {
              goodsInfo: {
                id,
                code,
                name,
                image,
              },
              skus,
              ...values,
            };
          });

          let data = transformedData.flatMap((parent, index) => {
            const { skus, parentId, ...parentRest } = parent;
            return skus.map((sku, skuIndex) => ({
              ...parentRest,
              ...sku,
              _parentId: index,
              weight: sku?.weight ? sku.weight : undefined,
              key: `${index}-${skuIndex}`,
            }));
          });

          // 根据 platformType 和 editPriceSource 更新数据
          if (!isEmpty(editPriceSource)) {
            // 查找与当前 platformType 匹配的 editPriceSource 数据
            const matchedEditData = editPriceSource[platformType];
            if (matchedEditData) {
              matchedEditData.forEach((goodsGroup: any) => {
                Object.keys(goodsGroup).forEach((goodsId) => {
                  const items = goodsGroup[goodsId];
                  items.forEach((editItem: any) => {
                    data = data.map((dataItem) => {
                      if (
                        dataItem.goodsInfo?.id === goodsId &&
                        dataItem.id === editItem.id
                      ) {
                        const { _parentId, key, ...editItemWithoutMeta } =
                          editItem;
                        return { ...dataItem, ...editItemWithoutMeta };
                      }
                      return dataItem;
                    });
                  });
                });
              });
            }
          }

          setInitialDataSource(data);
          return data;
        });
      }
    }, [skuPreViewData]);

    useUpdateEffect(() => {
      const triggerValidation = async () => {
        await editableTableRef?.current?.validateFields();
      };

      if ((dataSource?.length ?? 0) > 0 && editableTableRef.current) {
        triggerValidation();
      }
    }, [dataSource, editableTableRef.current]);

    const submit = useCallback(async () => {
      const isValid = await editableTableRef.current?.validateFields();

      if (!isValid) {
        msgError('请完善信息');
        return;
      }

      // setDataSource(dataSource);
      setResultDataSource(dataSource);
      setInitialDataSource(dataSource);
      await onSubmit(dataSource);
      setModalOpen(false);
    }, [dataSource, onSubmit]);

    const priceTypeTitle = useMemo(() => {
      const platformKey = PlatformTypeEnum[
        platformType as keyof typeof PlatformTypeEnum
      ] as unknown as keyof typeof PriceTypeTitleEnum;

      return PriceTypeTitleEnum[platformKey] || '价格';
    }, [platformType]);

    return (
      <Fragment>
        {children(showModal)}
        <Modal
          type="edit"
          title="查看价格与库存"
          open={modalOpen}
          width={1200}
          onOk={submit}
          okText={okText}
          maskArea="body"
          destroyOnClose
          onCancel={() => {
            closeModal();
            form.resetFields();
          }}
        >
          <Flex vertical className="h-full w-full overflow-hidden">
            <Form
              id="17364125872777"
              form={form}
              onFinish={formSubmit}
              initialValues={{
                priceTakeValue: 2,
                pddPriceType: PddPriceTypeEnum.单买价,
              }}
            >
              <Row gutter={8}>
                <Col span={13}>
                  <Flex gap={6}>
                    <Condition visible={isPdd}>
                      <Form.Item
                        label=""
                        name="pddPriceType"
                        style={{ width: 80 }}
                      >
                        <Select
                          size="small"
                          options={[
                            {
                              label: '单买价',
                              value: PddPriceTypeEnum.单买价,
                            },
                            {
                              label: '拼单价',
                              value: PddPriceTypeEnum.拼单价,
                            },
                          ]}
                        />
                      </Form.Item>
                    </Condition>

                    <Form.Item
                      label={`${!isPdd ? priceTypeTitle : ''}=`}
                      name="priceType"
                      initialValue={{
                        basicPrice: 5,
                        percentage: 100,
                        operator: 1,
                        // fixedValue: 0,
                      }}
                    >
                      <CalculatePriceInput
                        priceTypeOptions={priceOptions}
                        calculateOptions={[
                          {
                            label: '+',
                            value: 1,
                          },
                          {
                            label: '-',
                            value: 2,
                          },
                        ]}
                      />
                    </Form.Item>
                  </Flex>
                </Col>
                <Col span={6}>
                  <Form.Item label="库存" name="kucun">
                    <InputNumber
                      width={100}
                      placeholder="请输入库存"
                      precision={0}
                      min={0}
                      max={kucunInputMax}
                    />
                  </Form.Item>
                </Col>
                <Col span={5}>
                  <Button type="primary" onClick={() => form.submit()}>
                    批量填充
                  </Button>
                </Col>
              </Row>
              <Condition visible={isShowPriceTakeValue}>
                <Form.Item label="价格取值" name="priceTakeValue">
                  <Radio.Group
                    // defaultValue={AnnouncementTypeEnum.versionUpdate}
                    options={[
                      {
                        label: '保留1位小数',
                        value: 1,
                      },
                      {
                        label: '保留2位小数',
                        value: 2,
                      },
                      { label: '四舍五入取整', value: 3 },
                    ]}
                  />
                </Form.Item>
              </Condition>
            </Form>

            <EditableTable
              loading={isLoading}
              ref={editableTableRef}
              columnsSetting={false}
              resizableHeader
              id="1730530206722"
              scroll={{
                y: 500,
              }}
              rowKey="key"
              dataSource={dataSource}
              columns={columns}
              pagination={false}
              handleSave={handleSave}
              virtual={false}
              showPopoverFormItem
              // showIndex
            />
          </Flex>
        </Modal>
      </Fragment>
    );
  },
);

export default PriceAndInventoryModal;
