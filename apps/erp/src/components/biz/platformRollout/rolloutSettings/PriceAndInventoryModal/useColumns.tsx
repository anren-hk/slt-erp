import { getControlPriceRangeText } from '@/components/biz/commodityPriceControl/controlPriceDetailModal/utils';
import type { TableColumnType } from '@slt/base-ui';
import {
  Condition,
  Flex,
  GoodsImage,
  SysTooltip,
  Typography,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';

import { maxInputWeight, PlatformTypeEnum } from '@slt/utils';
import { isNil } from 'lodash-es';
import { useCallback, useMemo } from 'react';
import type { InventoryAndPriceDataItem } from '.';
import { createCostAuthColumn } from '@/utils/globalAuth';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

interface CustomTableColumnType extends TableColumnType<CommonRecord> {
  fieldProps?: Record<string, any>;
  formItemProps?: Record<string, any>;
}

interface DataSourceItem {
  price?: number | string;
  platformSkuPriceField?: number | string;
  priceControls?: string[] | null;
  _parentId?: string | number | null;
}

export const useColumns = (props: {
  type?: string | undefined;
  dataSource: DataSourceItem[] | undefined;
  kucunInputMax?: number;
  isFenXiao?: boolean;
  dataSourceRef: React.RefObject<InventoryAndPriceDataItem[]>;
}) => {
  const { type, dataSource, kucunInputMax, isFenXiao, dataSourceRef } = props;

  const { costVisible } = useCostAuthContext();

  const validateSupplierPriceRange = useCallback(
    (
      value: string | number,
      min: string | number,
      max: string | number,
      distributionType: number,
    ) => {
      //非分销商品
      if (distributionType === 1) {
        return Promise.resolve();
      }
      if (!isNil(min) && Number(min) !== -1 && Number(value) < Number(min)) {
        return Promise.reject(new Error('不在供应商控价范围内'));
      }

      if (!isNil(max) && Number(max) !== -1 && Number(value) > Number(max)) {
        return Promise.reject(new Error('不在供应商控价范围内'));
      }
      return Promise.resolve();
    },
    [],
  );

  const selectType = useMemo(() => {
    return Number(type) as PlatformTypeEnum;
  }, [type]);

  const { maxPrice } = useMemo(() => {
    const priceList: number[] =
      dataSource
        ?.filter((item: any) => !isNil(item.price))
        .map((item: any) => Number(item.price)) ?? [];

    return {
      maxPrice: priceList.length ? Math.max(...priceList) : undefined,
    };
  }, [dataSource]);

  //拼多多
  const { maxSinglePrice } = useMemo(() => {
    const priceList: number[] =
      dataSource
        ?.filter((item: any) => !isNil(item.platformSkuPriceField))
        .map((item: any) => Number(item.platformSkuPriceField)) ?? [];

    return {
      maxSinglePrice: priceList.length ? Math.max(...priceList) : undefined,
    };
  }, [dataSource]);

  const shouldHidePriceRange = useMemo(() => {
    return (
      dataSource?.every(
        (item: any) =>
          !item.priceControls ||
          (Array.isArray(item.priceControls) &&
            item.priceControls.length === 0),
      ) ?? false
    );
  }, [dataSource]);

  const getSpecialPriceColumn = useCallback(() => {
    switch (selectType) {
      case PlatformTypeEnum.天猫:
      case PlatformTypeEnum.淘宝:
        return [
          {
            title: '一口价',
            key: 'platformPriceField',
            valueType: 'inputNumber',

            titleRender: (text: string) => (
              <Flex gap={4}>
                <Typography.Text type="danger">*</Typography.Text>
                {text}
              </Flex>
            ),
            fieldProps: {
              // disabled: isDistributedGoods || isView,
              precision: 2,
              min: 0.01,
              max: 1000000,
            },
            onCell: (record: { _parentId: number }, index: number) => {
              const groupIndex = dataSource?.findIndex(
                (item) => item._parentId === record._parentId,
              );
              return {
                rowSpan:
                  index === groupIndex
                    ? dataSource?.filter(
                        (item) => item._parentId === record._parentId,
                      ).length
                    : 0,
              };
            },
            formItemProps: {
              rulesWithRecord: (record: CommonRecord) => {
                return [
                  {
                    validator: (_: any, value: number) => {
                      if (isNil(value)) {
                        return Promise.reject(new Error('一口价必填'));
                      }

                      const isExistSku = dataSourceRef.current
                        ?.map((val) => val.price)
                        ?.some((item: any) => Number(item) === Number(value));

                      if (!isExistSku) {
                        return Promise.reject(
                          new Error(
                            '商品"一口价"必须与"商品销售规格"列表里有库存的sku其中之一保持一致',
                          ),
                        );
                      }

                      return Promise.resolve();
                    },
                  },
                ];
              },
              validateTrigger: 'onBlur',
            },
          },
        ];
      case PlatformTypeEnum.拼多多:
        return [
          {
            title: '商品参考价',

            key: 'platformPriceField',
            valueType: 'inputNumber',
            titleRender: (text: string) => (
              <Flex gap={4}>
                <Typography.Text type="danger">*</Typography.Text>
                {text}
              </Flex>
            ),
            onCell: (record: { _parentId: number }, index: number) => {
              const groupIndex = dataSource?.findIndex(
                (item) => item._parentId === record._parentId,
              );
              return {
                rowSpan:
                  index === groupIndex
                    ? dataSource?.filter(
                        (i) => i._parentId === record._parentId,
                      ).length
                    : 0,
              };
            },
            fieldProps: {
              precision: 2,
              min: 0.01,
              max: 10000000,
            },
            formItemProps: {
              rulesWithRecord: (record: CommonRecord) => {
                return [
                  {
                    validator: (_: any, value: string | number) => {
                      if (isNil(value)) {
                        return Promise.reject(new Error('商品参考价必填'));
                      }

                      if (Number(value) < 0.01 || Number(value) > 10000000) {
                        return Promise.reject(
                          new Error('商品参考价为0.01～10000000.00之间的值'),
                        );
                      }
                      if (maxSinglePrice && Number(value) <= maxSinglePrice) {
                        return Promise.reject(
                          new Error('参考价应大于商品最大单买价'),
                        );
                      }
                      if (
                        maxSinglePrice &&
                        Number(value) > maxSinglePrice * 5
                      ) {
                        return Promise.reject(
                          new Error('参考价不得高于最高规格单买价的5倍'),
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ];
              },

              validateTrigger: 'onChange',
            },
          },
        ];
      case PlatformTypeEnum.快手:
        return [
          {
            title: '划线价',
            key: 'platformPriceField',
            valueType: 'inputNumber',

            width: 120,
            fieldProps: {
              precision: 2,
              min: 0.01,
              max: 10000000,
            },
            onCell: (record: { _parentId: number }, index: number) => {
              const groupIndex = dataSource?.findIndex(
                (item) => item._parentId === record._parentId,
              );
              return {
                rowSpan:
                  index === groupIndex
                    ? dataSource?.filter(
                        (i) => i._parentId === record._parentId,
                      ).length
                    : 0,
              };
            },
            formItemProps: {
              rules: [
                {
                  validator: (_: any, value: string) => {
                    if (isNil(value)) {
                      return Promise.resolve();
                    }

                    if (maxPrice && Number(value) <= maxPrice) {
                      return Promise.reject(
                        new Error('划线价必须大于规格的最高价'),
                      );
                    }
                    if (maxPrice && Number(value) > maxPrice * 10) {
                      return Promise.reject(
                        new Error('划线价不可超过规格最高单价的10倍'),
                      );
                    }
                    return Promise.resolve();
                  },
                },
              ],
              validateTrigger: 'onChange',
            },
          },
        ];
      case PlatformTypeEnum.有赞:
        return [
          {
            title: '划线价',
            fixed: 'left',
            key: 'platformPriceField',
            valueType: 'inputNumber',
            fieldProps: {
              precision: 2,
              min: 0.01,
              max: 10000000,
            },
            formItemProps: {
              rulesWithRecord: (record: CommonRecord) => {
                return [
                  {
                    validator: (_: any, value: string) => {
                      if (isNil(value)) {
                        return Promise.resolve();
                      }

                      if (maxPrice && Number(value) <= maxPrice) {
                        return Promise.reject(
                          new Error('划线价必须大于规格的最高价'),
                        );
                      }

                      return Promise.resolve();
                    },
                  },
                ];
              },
            },
            onCell: (record: { _parentId: number }, index: number) => {
              const groupIndex = dataSource?.findIndex(
                (item) => item._parentId === record._parentId,
              );
              return {
                rowSpan:
                  index === groupIndex
                    ? dataSource?.filter(
                        (i) => i._parentId === record._parentId,
                      ).length
                    : 0,
              };
            },
          },
        ];
      default:
        return [];
    }
  }, [dataSource, dataSourceRef, maxPrice, maxSinglePrice, selectType]);

  const getInventoryColumn = useCallback(() => {
    return [
      {
        title: '库存',
        key: 'quantity',
        // editable: false,
        titleRender: (text: string) => (
          <Flex gap={4}>
            <Typography.Text type="danger">*</Typography.Text>
            {text}
          </Flex>
        ),
        valueType: 'inputNumber',
        fieldProps: {
          precision: 0,
          min: 0,
          max: kucunInputMax,
        },
        formItemProps: {
          rulesWithRecord: (record: CommonRecord) => {
            return [{ required: true, message: '请输入库存' }];
          },
        },
      },
    ];
  }, [kucunInputMax]);

  const getPriceColumn = useCallback(() => {
    // 公共配置
    const createPriceColumn = (
      title: string,
      key: string,
      extra: Partial<CustomTableColumnType> = {},
      isRequired = true,
    ) => ({
      title,
      key,
      dataIndex: key,
      valueType: 'inputNumber',
      titleRender: (text: string) => {
        return (
          <Flex gap={4}>
            <Condition visible={isRequired}>
              <Typography.Text type="danger">*</Typography.Text>
            </Condition>

            {text}
          </Flex>
        );
      },
      fieldProps: {
        precision: 2,
        ...extra.fieldProps,
      },
      formItemProps: {
        ...extra.formItemProps,
      },
    });

    switch (selectType) {
      case PlatformTypeEnum.淘宝:
      case PlatformTypeEnum.天猫:
        return [
          createPriceColumn('价格', 'price', {
            fieldProps: {
              min: 0.01,
              max: 1000000,
            },
            formItemProps: {
              rulesWithRecord: (record: {
                priceControls: string[];
                distributionType: number;
              }) => {
                console.log('record', record);

                return [
                  {
                    validator: (_: any, value: string) => {
                      const [min, max] = record?.priceControls ?? [];

                      if (isNil(value)) {
                        return Promise.reject(new Error('价格必填'));
                      }

                      if (Number(value) < 0.01 || Number(value) > 1000000) {
                        return Promise.reject(
                          new Error('价格为0.01～1000000.00之间的值'),
                        );
                      }

                      return validateSupplierPriceRange(
                        value,
                        min,
                        max,
                        record?.distributionType,
                      );
                    },
                  },
                ];
              },

              validateTrigger: 'onChange',
            },
          }),
        ];

      case PlatformTypeEnum.拼多多:
        return [
          createPriceColumn('拼单价', 'price', {
            fieldProps: {
              min: 0.01,
              max: 1000000,
            },
            formItemProps: {
              rulesWithRecord: (record: {
                priceControls: string[];
                platformSkuPriceField: number;
                distributionType: number;
              }) => {
                return [
                  {
                    validator: (_: any, value: string) => {
                      const [min, max] = record?.priceControls ?? [];
                      if (isNil(value)) {
                        return Promise.reject(new Error('拼单价必填'));
                      }

                      if (Number(value) < 0.01 || Number(value) > 1000000) {
                        return Promise.reject(
                          new Error('拼单价为0.01～1000000.00之间的值'),
                        );
                      }

                      if (
                        !isNil(record?.platformSkuPriceField) &&
                        Number(record?.platformSkuPriceField) - Number(value) <
                          1
                      ) {
                        return Promise.reject(
                          new Error('拼单价至少比单买价低1元'),
                        );
                      }

                      return validateSupplierPriceRange(
                        value,
                        min,
                        max,
                        record?.distributionType,
                      );
                    },
                  },
                ];
              },
            },
          }),
          createPriceColumn('单买价', 'platformSkuPriceField', {
            fieldProps: {
              min: 0.01,
              max: 1000000,
            },
            formItemProps: {
              rulesWithRecord: (record: {
                priceControls: string[];
                distributionType: number;
              }) => {
                return [
                  {
                    validator: (_: CommonRecord, value: string) => {
                      const [min, max] = record?.priceControls ?? [];
                      if (isNil(value)) {
                        return Promise.reject(new Error('单买价必填'));
                      }

                      if (Number(value) < 0.01 || Number(value) > 1000000) {
                        return Promise.reject(
                          new Error('单买价为0.01～1000000.00之间的值'),
                        );
                      }

                      return validateSupplierPriceRange(
                        value,
                        min,
                        max,
                        record?.distributionType,
                      );
                    },
                  },
                ];
              },
            },
          }),
          {
            title: '重量（kg）',
            key: 'weight',
            valueType: 'inputNumber',
            fieldProps: {
              precision: 3,
              min: 0,
              max: 8,
            },
            formItemProps: {
              rulesWithRecord: (record: CommonRecord) => {
                return [
                  {
                    validator: (_: CommonRecord, value: string) => {
                      if (Number(value) < 0 || Number(value) > 8) {
                        return Promise.reject(
                          new Error('重量为0.00～8.00之间的值'),
                        );
                      }

                      return Promise.resolve();
                    },
                  },
                ];
              },
            },
          },
        ];

      case PlatformTypeEnum.小红书:
        return [
          createPriceColumn('价格', 'price', {
            fieldProps: {
              min: 0.1,
              max: 100000,
            },
            formItemProps: {
              rulesWithRecord: (record: {
                priceControls: string[];
                distributionType: number;
              }) => {
                return [
                  {
                    validator: (_: CommonRecord, value: string) => {
                      const [min, max] = record?.priceControls ?? [];
                      if (isNil(value)) {
                        return Promise.reject(new Error('价格必填'));
                      }

                      if (Number(value) < 0.1 || Number(value) > 1000000) {
                        return Promise.reject(
                          new Error('价格为0.1～1000000.00之间的值'),
                        );
                      }

                      return validateSupplierPriceRange(
                        value,
                        min,
                        max,
                        record?.distributionType,
                      );
                    },
                  },
                ];
              },
            },
          }),
          createPriceColumn(
            '市场价',
            'platformSkuPriceField',
            {
              fieldProps: {
                min: 0.1,
                max: 100000,
              },
              formItemProps: {
                rulesWithRecord: (record: { price: number }) => {
                  return [
                    {
                      validator: (_: any, value: number) => {
                        const price = record?.price;
                        if (!isNil(value) && !isNil(price)) {
                          if (Number(value) < 0.1 || Number(value) > 1000000) {
                            return Promise.reject(
                              new Error('价格为0.1～1000000.00之间的值'),
                            );
                          }

                          if (Number(value) < Number(price)) {
                            return Promise.reject(new Error('市场价必须≥售价'));
                          }

                          if (Number(value) > Number(price) * 5) {
                            return Promise.reject(
                              new Error('市场价不能超过售价的5倍'),
                            );
                          }
                        }

                        return Promise.resolve();
                      },
                    },
                  ];
                },
              },
            },
            false,
          ),
        ];

      case PlatformTypeEnum.京东:
        return [
          createPriceColumn('京东价', 'price', {
            fieldProps: {
              min: 0.01,
              max: 999999999.99,
            },
            formItemProps: {
              rulesWithRecord: (record: {
                priceControls: string[];
                distributionType: number;
              }) => {
                return [
                  {
                    validator: (_: CommonRecord, value: string) => {
                      const [min, max] = record?.priceControls ?? [];
                      if (isNil(value)) {
                        return Promise.reject(new Error('京东价必填'));
                      }

                      if (
                        Number(value) < 0.01 ||
                        Number(value) > 999999999.99
                      ) {
                        return Promise.reject(
                          new Error('京东价为0.01～999999999.99之间的值'),
                        );
                      }

                      return validateSupplierPriceRange(
                        value,
                        min,
                        max,
                        record?.distributionType,
                      );
                    },
                  },
                ];
              },
            },
          }),
          createPriceColumn(
            '划线价',
            'platformSkuPriceField',
            {
              fieldProps: {
                min: 0.01,
                max: 999999999.99,
              },
              formItemProps: {
                rulesWithRecord: (record: CommonRecord) => {
                  return [
                    {
                      validator: (_: CommonRecord, value: string) => {
                        if (
                          !isNil(value) &&
                          (Number(value) < 0.01 || Number(value) > 999999999.99)
                        ) {
                          return Promise.reject(
                            new Error('仅支持0.01~999999999.99间的2位小数'),
                          );
                        }

                        if (!isNil(value) && Number(value) < record?.price) {
                          return Promise.reject(
                            new Error(`划线价需大于等于京东价`),
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ];
                },
              },
            },
            false,
          ),
        ];

      case PlatformTypeEnum.视频号小店:
        return [
          createPriceColumn('售卖价', 'price', {
            fieldProps: {
              min: 0.01,
              max: 10000000,
            },
            formItemProps: {
              rulesWithRecord: (record: {
                priceControls: string[];
                distributionType: number;
              }) => {
                return [
                  {
                    validator: (_: CommonRecord, value: string) => {
                      const [min, max] = record?.priceControls ?? [];
                      if (isNil(value)) {
                        return Promise.reject(new Error('售卖价必填'));
                      }

                      if (Number(value) < 0.01 || Number(value) > 10000000.0) {
                        return Promise.reject(
                          new Error('售卖价为0.01～10000000.0之间的值'),
                        );
                      }

                      return validateSupplierPriceRange(
                        value,
                        min,
                        max,
                        record?.distributionType,
                      );
                    },
                  },
                ];
              },
            },
          }),
        ];

      case PlatformTypeEnum.抖音:
        return [
          createPriceColumn('售价', 'price', {
            fieldProps: {
              min: 0.01,
              max: 9999999.99,
            },
            formItemProps: {
              rulesWithRecord: (record: {
                priceControls: string[];
                distributionType: number;
              }) => {
                return [
                  {
                    validator: (_: CommonRecord, value: string) => {
                      const [min, max] = record?.priceControls ?? [];
                      if (isNil(value)) {
                        return Promise.reject(new Error('售价必填'));
                      }

                      if (Number(value) < 0.01 || Number(value) > 9999999.99) {
                        return Promise.reject(
                          new Error('售价为0.01～9999999.99之间的值'),
                        );
                      }

                      return validateSupplierPriceRange(
                        value,
                        min,
                        max,
                        record?.distributionType,
                      );
                    },
                  },
                ];
              },
            },
          }),
        ];

      case PlatformTypeEnum.快手:
        return [
          createPriceColumn('价格', 'price', {
            fieldProps: {
              min: 0.01,
              max: 99999.0,
            },
            formItemProps: {
              rulesWithRecord: (record: {
                priceControls: string[];
                distributionType: number;
              }) => {
                return [
                  {
                    validator: (_: CommonRecord, value: string) => {
                      const [min, max] = record?.priceControls ?? [];
                      if (isNil(value)) {
                        return Promise.reject(new Error('价格必填'));
                      }

                      if (Number(value) < 0.01 || Number(value) > 99999.0) {
                        return Promise.reject(
                          new Error('价格为0.01～99999.00之间的值'),
                        );
                      }

                      return validateSupplierPriceRange(
                        value,
                        min,
                        max,
                        record?.distributionType,
                      );
                    },
                  },
                ];
              },
            },
          }),
        ];

      case PlatformTypeEnum.有赞:
        return [
          createPriceColumn('价格', 'price', {
            fieldProps: {
              min: 0.01,
              max: 99999,
            },
            formItemProps: {
              rulesWithRecord: (record: {
                priceControls: string[];
                distributionType: number;
              }) => {
                return [
                  // { required: true, message: '请输入京东价' },
                  {
                    validator: (_: CommonRecord, value: string) => {
                      const [min, max] = record?.priceControls ?? [];
                      if (isNil(value)) {
                        return Promise.reject(new Error('价格必填'));
                      }

                      if (Number(value) < 0.01 || Number(value) > 99999.0) {
                        return Promise.reject(
                          new Error('价格为0.01～99999.00之间的值'),
                        );
                      }

                      return validateSupplierPriceRange(
                        value,
                        min,
                        max,
                        record?.distributionType,
                      );
                    },
                  },
                ];
              },
            },
          }),
          {
            title: '重量（kg）',
            key: 'weight',

            valueType: 'inputNumber',
            fieldProps: {
              precision: 3,
              min: 0,
              max: maxInputWeight,
            },
          },
        ];

      default:
        return [];
    }
  }, [selectType, validateSupplierPriceRange]);

  const columns = useMemo(() => {
    return [
      {
        title: '商品信息',
        dataIndex: 'goods',
        key: 'goods',
        width: 200,
        onCell: (record: { _parentId: number }, index: number) => {
          const groupIndex = dataSource?.findIndex(
            (item) => item._parentId === record._parentId,
          );
          return {
            rowSpan:
              index === groupIndex
                ? dataSource?.filter((i) => i._parentId === record._parentId)
                    .length
                : 0,
          };
        },
        render: (record: {
          goodsInfo: { image: string; name: string; code: string };
        }) => {
          const { image = '', name, code } = record?.goodsInfo ?? {};
          return (
            <>
              <Flex gap={4} align="center">
                <GoodsImage src={image || ''} size="small" />
                <Flex vertical gap={2} className="w-[170px]">
                  <Typography.Text ellipsis={{ tooltip: true }}>
                    {name || ''}
                  </Typography.Text>
                  <Typography.Text
                    type="secondary"
                    ellipsis={{ tooltip: true }}
                  >
                    {code || ''}
                  </Typography.Text>
                </Flex>
              </Flex>
            </>
          );
        },
      },
      ...getSpecialPriceColumn(),

      {
        title: '规格信息',
        dataIndex: 'skuInfo',
        width: 200,
        key: 'skuInfo',
        editable: false,
        render: (record: { image: string; name: string; code: string }) => {
          const { image = '', name, code } = record ?? {};
          return (
            <>
              <Flex gap={4} align="center">
                <GoodsImage src={image || ''} size="small" />
                <Flex vertical gap={2} className="w-[170px]">
                  <Typography.Text ellipsis={{ tooltip: true }}>
                    {name || ''}
                  </Typography.Text>
                  <Typography.Text
                    type="secondary"
                    ellipsis={{ tooltip: true }}
                  >
                    {code || ''}
                  </Typography.Text>
                </Flex>
              </Flex>
            </>
          );
        },
      },
      ...getInventoryColumn(),
      ...getPriceColumn(),

      {
        title: '控价范围',
        dataIndex: 'priceRange',
        key: 'priceRange',
        editable: false,
        hidden: shouldHidePriceRange,
        render: (record: { priceControls: string[] }) => {
          return getControlPriceRangeText({
            controlPriceStart: record?.priceControls?.[0],
            controlPriceEnd: record?.priceControls?.[1],
          });
        },
      },
      {
        title: '成本价',
        dataIndex: 'costPrice',
        key: 'costPrice',
        editable: false,
      },
      createCostAuthColumn(
        {
          title: '利润率',
          editable: false,
          key: 'profitRate',
          titleRender: (title: string) => {
            return (
              <Flex gap={4}>
                <Typography.Text>{title}</Typography.Text>
                <SysTooltip title="利润率=（售价-成本价）/成本价" />
              </Flex>
            );
          },
          render: (record: { price: string; costPrice: string }) => {
            const skuPrice = record?.price;

            const costPrice = record?.costPrice;

            if (isNil(skuPrice) || isNil(costPrice)) {
              return '-';
            }

            if (!Number(costPrice)) {
              return '-';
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
        dataIndex: 'pricingPrice',
        key: 'pricingPrice',
        editable: false,
      },
      {
        title: '标准售价',
        dataIndex: 'standardPrice',
        key: 'standardPrice',
        editable: false,
      },
      {
        title: '最低售价',
        dataIndex: 'lowestPrice',
        key: 'lowestPrice',
        editable: false,
      },
      {
        title: '基础分销价',
        dataIndex: 'basicDistributionPrice',
        key: 'basicDistributionPrice',
        hidden: isFenXiao,
        editable: false,
      },
    ].filter((col) => !!col);
  }, [
    dataSource,
    getInventoryColumn,
    getPriceColumn,
    getSpecialPriceColumn,
    isFenXiao,
    shouldHidePriceRange,
  ]);

  return columns;
};
