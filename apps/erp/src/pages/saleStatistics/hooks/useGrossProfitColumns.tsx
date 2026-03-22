import { DockingType } from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useShopList } from '@/hooks/useShopList';
import { srcChannelListOptions } from '@/pages/order/constants';
import { OrderDetails } from '@/pages/orderDetails/OrderDetails';
import { OrderDetails as AfterSaleOrderDetail } from '@/pages/afterSaleOrderManagement/afterSaleOrderDetail/OrderDetails';
import { routerMap } from '@/router/routerMap';
import { getBusinessDataByBillData } from '@/utils/bill';
import {
  ColumnWidth,
  Flex,
  Form,
  QuestionCircleOutlined,
  SysTooltip,
  Tag,
  Tooltip,
  Typography,
  type NewFormInstance,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useDepartments, type QueryFormListItem } from '@slt/biz-ui';
import { useQuery } from '@slt/net-query';
import {
  billSaleReportSaleEnum,
  iacUserSelectInputMore,
  purchaseConfigQueryService,
  type RequestSaleReportNetProfitAmountHeaderData,
  type RequestSaleReportNetProfitAmountListData,
  type ResponseSaleReportDetailListData,
  type ResponseSaleReportNetProfitAmountListData,
} from '@slt/services';
import {
  BillBusinessType,
  DistributionTypeEnum,
  enumToOptions,
  type CommonSelectEnum,
} from '@slt/utils';
import { useCallback, useMemo, useState } from 'react';
import SaleReturnBillListCell from '../components/SaleReturnBillListCell';
import {
  BomStatisticsTypeOptions,
  IsBomOption,
  SalesStatisticsDimensionType,
  type SearchDataType,
} from '../types';
import { useToCombinedGood } from './useToCombinedGood';
import { bomListTips, bomStatisticsTypeTips } from '../constants';
import { useOpenTaxRate } from '@/store/system';

type UseColumnsProps = {
  form: NewFormInstance<RequestSaleReportNetProfitAmountHeaderData>;
  type: SalesStatisticsDimensionType;
  searchData?: SearchDataType;
};

const { Text, Link } = Typography;

/** 数量 */
const commonQuantityColumns = [
  {
    width: ColumnWidth.Action,
    title: '销售出库数',
    key: 'outSaleQty',
  },
  {
    width: ColumnWidth.Action,
    title: '销售退货数',
    key: 'returnSaleQty',
  },
  {
    width: ColumnWidth.Action,
    title: '退货率',
    key: 'returnRate',
  },
  {
    width: ColumnWidth.Action,
    title: '合计销售数量',
    key: 'summarySaleQty',
  },
];
/** 金额 */
const commonAmountColumns = [
  {
    width: ColumnWidth.Action,
    title: '销售出库金额',
    key: 'outDiscountTotalAmount',
  },
  {
    width: ColumnWidth.Action,
    title: '销售退货金额',
    key: 'returnDiscountTotalAmount',
  },
  {
    width: ColumnWidth.Action,
    title: '合计销售金额',
    key: 'summaryDiscountTotalAmount',
  },
];
/** 成本 */
const commonCostColumns = [
  {
    width: ColumnWidth.Action,
    title: '销售成本金额',
    key: 'outSaleTotalCost',
  },
  {
    width: ColumnWidth.Action,
    title: '销售退回成本',
    key: 'returnSaleTotalCost',
  },
  {
    width: ColumnWidth.Action,
    title: '合计销售成本',
    key: 'summarySaleTotalCost',
  },
];

/** 客户 */
const customerColumns = [
  {
    width: ColumnWidth.Action,
    title: '客户名称',
    key: 'consumerName',
  },
  {
    width: ColumnWidth.Action,
    title: '客户编码',
    key: 'consumerNo',
  },
];
/** 店铺 */
const shopColumns = [
  {
    width: ColumnWidth.Action,
    title: '店铺名称',
    key: 'shopName',
  },
  {
    width: ColumnWidth.Action,
    title: '店铺所属平台',
    key: 'platformName',
  },
  {
    width: ColumnWidth.Action,
    title: '店铺状态',
    key: 'shopStatus',
    render: (status: boolean) => {
      return status ? '启用' : '停用';
    },
  },
];

const blueHeaderStyle = {
  onHeaderCell: () => ({
    style: {
      backgroundColor: '#DBF1FD',
    },
  }),
};
const purpleHeaderStyle = {
  onHeaderCell: () => ({
    style: {
      backgroundColor: '#E1E0FE',
    },
  }),
};
const orangeHeaderStyle = {
  onHeaderCell: () => ({
    style: {
      backgroundColor: '#FBE9CF',
    },
  }),
};

/** 单据 */
const billColumns = [
  {
    width: ColumnWidth.Action,
    title: '单据日期',
    key: 'billDateTime',
  },
  {
    width: ColumnWidth.Action,
    title: '单据编号',
    key: 'billNo',
  },
  {
    width: ColumnWidth.Action,
    title: '单据类型',
    key: 'billTypeName',
  },
  {
    width: ColumnWidth.Action,
    title: '业务类型',
    key: 'businessTypeName',
  },
  {
    width: ColumnWidth.Action,
    title: '仓库名称',
    key: 'warehouseName',
  },
  {
    width: ColumnWidth.Action,
    title: '部门',
    key: 'departmentName',
  },
  {
    width: ColumnWidth.Action,
    title: '业务员',
    key: 'salesManName',
  },
];

export const useGrossProfitColumns = (params: UseColumnsProps) => {
  const { type, searchData, form } = params;
  const { data: purchaseData } = useQuery(purchaseConfigQueryService());
  const { data: typesList } = useQuery(billSaleReportSaleEnum());
  const { shopTypeList } = useShopList();
  const [businessTypes, setBusinessTypes] = useState<
    CommonSelectEnum<BillBusinessType>[]
  >([]);

  const { openTab } = useOpenTab();
  const { departmentOptions } = useDepartments();
  const { handleToCombinedGood } = useToCombinedGood();
  const openTaxRate = useOpenTaxRate();

  const bomList = Form.useWatch('bomList', form) as unknown as IsBomOption;

  /** 商品 */
  const goodColumns = useMemo(
    () => [
      {
        width: ColumnWidth.Action,
        title: '商品名称',
        key: 'goodsName',
        titleRender: (text: string) => {
          return (
            <Text title="此明细按照商品最小维度统计，包含了组合品中所含的明细商品，若想查看组合品的明细，请进行筛选">
              {text}
            </Text>
          );
        },
      },
      {
        width: ColumnWidth.Action,
        title: '商品编码',
        key: 'goodsCode',
        render: (
          text: string,
          record: ResponseSaleReportNetProfitAmountListData,
        ) => {
          if (record.isBom) {
            return (
              <Flex
                align="center"
                onClick={() =>
                  handleToCombinedGood(
                    record.goodsCode,
                    record.distributionType,
                  )
                }
              >
                <Tag color="blue">组合</Tag>
                {record.distributionType ===
                DistributionTypeEnum.Distribution ? (
                  <Tag color="blue">分销</Tag>
                ) : null}
                <Link ellipsis title={text}>
                  {text}
                </Link>
              </Flex>
            );
          }
          return (
            <Flex align="center">
              {record.distributionType === DistributionTypeEnum.Distribution ? (
                <Tag color="blue">分销</Tag>
              ) : null}
              <Text ellipsis title={text}>
                {text}
              </Text>
            </Flex>
          );
        },
      },
      {
        width: ColumnWidth.Action,
        title: '规格名称',
        key: 'skuName',
      },
      {
        width: ColumnWidth.Action,
        title: '规格编码',
        key: 'skuCode',
      },
      {
        width: ColumnWidth.Common,
        title: '商家自建分类',
        key: 'categoryName',
      },
      {
        width: ColumnWidth.Common,
        title: '商品标签',
        key: 'tagNames',
      },
      {
        width: ColumnWidth.Common,
        title: '商品品牌',
        key: 'brandName',
      },
      {
        width: ColumnWidth.Number,
        title: '固定成本价',
        key: 'referenceCost',
      },
      {
        width: ColumnWidth.Number,
        title: '定价',
        key: 'pricingPrice',
      },
      {
        width: ColumnWidth.Action,
        title: '供应商',
        key: 'supplierName',
      },
    ],
    [handleToCombinedGood],
  );

  /**展示对应且已启用的平台*/
  const enableShopTypeList = useMemo(() => {
    return shopTypeList?.filter(
      (item) =>
        item.enable === 1 &&
        [DockingType.Shop, DockingType.ShopSheet].includes(item.dockingType),
    );
  }, [shopTypeList]);

  const handleToSaleDetailStatistics = useCallback(
    (record: ResponseSaleReportNetProfitAmountListData) => {
      // NOTE:不需要物流单号
      const { logisticsNoList, ...restSearchData } = searchData || {};
      const params: CommonRecord = { ...restSearchData };
      switch (type) {
        case SalesStatisticsDimensionType.商品:
          params.skuIdList = [{ label: record.goodsName, value: record.skuId }];
          break;
        case SalesStatisticsDimensionType.客户:
          params.consumerIdList = [
            { label: record.consumerName, value: record.consumerId },
          ];
          break;
        case SalesStatisticsDimensionType.店铺:
          params.shopIdList = [
            { label: record.shopName, value: record.shopId },
          ];
          break;
        case SalesStatisticsDimensionType.单据:
          params.noList = [record.billNo];
          params.billTypeList = [
            { label: record.billTypeName, value: record.billType },
          ];
          break;
        default:
          break;
      }

      delete params.reportType;

      openTab(routerMap.saleDetailStatistics.route, {
        tabSearch: params,
      });
    },
    [openTab, searchData, type],
  );

  const basicColumnsData: QueryFormListItem[] = useMemo(
    () => [
      {
        type: 'rangePicker',
        key: 'timeRange',
        formItemProps: {
          label: '时间范围',
          name: 'timeRange',
        },
        fieldProps: {
          needMinDate: true,
          placeholder: '请选择时间范围',
          format: 'YYYY-MM-DD HH:mm:ss',
          allowClear: true,
          showTime: true,
          fieldNames: {
            start: 'billDateTimeStart',
            end: 'billDateTimeEnd',
          },
        },
      },
      {
        type: 'select',
        key: 'bomList',
        formItemProps: {
          label: (
            <Text>
              是否组合品
              <Tooltip
                placement="bottom"
                getPopupContainer={() =>
                  document.querySelector('.sale-gross-profit-table' + type) ||
                  document.body
                }
                title={bomListTips.map((tip, index) => (
                  <Flex key={index}>{tip}</Flex>
                ))}
              >
                <QuestionCircleOutlined className="ml-xxs cursor-pointer" />
              </Tooltip>
            </Text>
          ),
          name: 'bomList',
        },
        fieldProps: {
          placeholder: '请选择是否组合品',
          options: enumToOptions(IsBomOption),
          onChange: (value: IsBomOption) => {
            if (value === IsBomOption.仅普通商品) {
              form.setFieldValue('bomSummaryType', undefined);
            } else {
              form.setFieldValue(
                'bomSummaryType',
                BomStatisticsTypeOptions.按组合品统计,
              );
            }
          },
        },
      },
    ],
    [form, type],
  );

  const searchColumnsData: QueryFormListItem[] = useMemo(
    () => [
      {
        type: 'select',
        key: 'billTypeList',
        formItemProps: {
          label: '单据类型',
          name: 'billTypeList',
        },
        fieldProps: {
          allowClear: true,
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: typesList || [],
          onChange: (keys: string[]) => {
            if (!typesList) {
              return;
            }

            const businessTypes = getBusinessDataByBillData(keys, typesList);
            setBusinessTypes(businessTypes);

            const { businessTypeList: businessTypeListValues } =
              form.getFieldsValue();

            // 当单据类型改变时，如果业务类型有选择的数据，需要根据新的单据类型，清除不存在的业务类型
            if (
              !businessTypeListValues ||
              businessTypeListValues.length === 0
            ) {
              return;
            }

            const newBusinessTypeListValues = businessTypeListValues.filter(
              (item) => {
                return businessTypes.some((type) => type.value === item);
              },
            );
            form.setFieldValue('businessTypeList', newBusinessTypeListValues);
          },
        },
      },
      {
        type: 'select',
        key: 'businessTypeList',
        formItemProps: {
          label: '业务类型',
          name: 'businessTypeList',
        },
        fieldProps: {
          allowClear: true,
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: purchaseData?.printCoordination
            ? businessTypes
            : businessTypes.filter(
                (item) => item.value !== BillBusinessType.出库印刷协同,
              ),
        },
      },
      {
        type: 'goodsTableSelect',
        key: 'skuIdList',
        fieldProps: {
          showDisabled: true,
          labelInValue: true,
        },
        formItemProps: {
          label: '包含商品',
          name: 'skuIdList',
        },
      },
      {
        type: 'clientTableSelect',
        key: 'consumerIdList',
        formItemProps: {
          label: '客户名称',
          name: 'consumerIdList',
        },
        fieldProps: {
          allowClear: true,
          maxTagCount: 'responsive',
          manual: true,
          mode: 'multiple',
        },
      },
      ...(type === SalesStatisticsDimensionType.商品
        ? [
            {
              type: 'supplierTableSelect',
              fieldProps: {
                params: {
                  permission: false,
                },
                mode: 'multiple',
              },
              formItemProps: {
                label: '供应商',
                name: 'supplierIdList',
              },
            },
          ]
        : []),
      {
        type: 'select',
        key: 'platformTypeList',
        formItemProps: {
          label: '平台',
          name: 'platformTypeList',
        },
        fieldProps: {
          allowClear: true,
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: enableShopTypeList,
          fieldNames: {
            label: 'mappingPlatformTypeName',
            value: 'mappingPlatformTypeValue',
          },
        },
      },
      {
        key: 'shopIdList',
        type: 'shopTableSelect',
        formItemProps: {
          label: '店铺',
          name: 'shopIdList',
        },
        fieldProps: {
          maxTagCount: 'responsive',
          allowClear: true,
          manual: true,
          mode: 'multiple',
        },
      },
      {
        key: 'warehouseIdList',
        type: 'warehouseTableSelect',
        formItemProps: {
          label: '仓库',
          name: 'warehouseIdList',
        },
        fieldProps: {
          maxTagCount: 'responsive',
          placeholder: '请选择仓库',
          allowClear: true,
          mode: 'multiple',
          manual: true,
        },
      },
    ],
    [
      businessTypes,
      typesList,
      enableShopTypeList,
      form,
      type,
      purchaseData?.printCoordination,
    ],
  );

  /** 开启管税时展示销售收入 */
  const salesRevenueColumns = useMemo(() => {
    return openTaxRate
      ? [
          {
            width: ColumnWidth.Remark,
            title: '销售收入',
            key: 'saleReceiveAmount',
            titleRender: () => (
              <SysTooltip title="销售收入=销售出库收入（折后不含税金额）-销售退货收入（折后不含税金额）">
                销售收入
              </SysTooltip>
            ),
          },
        ]
      : [];
  }, [openTaxRate]);

  /** 毛利 */
  const commonGrossProfitColumns = useMemo(() => {
    return [
      {
        width: ColumnWidth.Number,
        title: '运费成本',
        key: 'freightCostAmount',
      },
      {
        width: ColumnWidth.Number,
        title: '费用分摊',
        key: 'shareAmount',
      },
      ...salesRevenueColumns,
      {
        width: ColumnWidth.Number,
        title: '运费收入',
        key: 'freightAmount',
      },
      {
        width: ColumnWidth.Action,
        title: '销售毛利',
        key: 'netProfitAmount',
        titleRender: () => {
          const saleCostText =
            type === SalesStatisticsDimensionType.单据
              ? '销售成本'
              : '合计销售成本';
          return (
            <SysTooltip
              title={`销售毛利=${openTaxRate ? '销售收入' : '合计销售金额'}+运费收入-${saleCostText}-运费成本-费用分摊`}
            >
              销售毛利
            </SysTooltip>
          );
        },
      },
      {
        width: ColumnWidth.Action,
        title: '毛利率（%）',
        key: 'netProfitRate',
      },
    ];
  }, [openTaxRate, salesRevenueColumns]);

  const getTableColumnsByType = useCallback(
    (
      type: SalesStatisticsDimensionType,
    ): TableColumnType<ResponseSaleReportNetProfitAmountListData>[] => {
      switch (type) {
        case SalesStatisticsDimensionType.商品: {
          const saleAveragePriceColumn = {
            width: ColumnWidth.Action,
            title: '销售均价',
            key: 'averageSalePrice',
          };
          const costAveragePriceColumn = {
            width: ColumnWidth.Action,
            title: '成本均价',
            key: 'averageCostPrice',
          };
          return [
            ...goodColumns,
            ...commonQuantityColumns.map((column) => ({
              ...column,
              ...blueHeaderStyle,
            })),
            ...[saleAveragePriceColumn, ...commonAmountColumns].map(
              (column) => ({
                ...column,
                ...purpleHeaderStyle,
              }),
            ),
            ...[costAveragePriceColumn, ...commonCostColumns].map((column) => ({
              ...column,
              ...orangeHeaderStyle,
            })),
            ...commonGrossProfitColumns,
          ];
        }
        case SalesStatisticsDimensionType.客户:
          return [
            ...customerColumns,
            ...commonQuantityColumns.map((column) => ({
              ...column,
              ...blueHeaderStyle,
            })),
            ...commonAmountColumns.map((column) => ({
              ...column,
              ...purpleHeaderStyle,
            })),
            ...commonCostColumns.map((column) => ({
              ...column,
              ...orangeHeaderStyle,
            })),
            ...commonGrossProfitColumns,
          ];
        case SalesStatisticsDimensionType.店铺:
          return [
            ...shopColumns,
            ...commonQuantityColumns.map((column) => ({
              ...column,
              ...blueHeaderStyle,
            })),
            ...commonAmountColumns.map((column) => ({
              ...column,
              ...purpleHeaderStyle,
            })),
            ...commonCostColumns.map((column) => ({
              ...column,
              ...orangeHeaderStyle,
            })),
            ...commonGrossProfitColumns,
          ];
        case SalesStatisticsDimensionType.单据: {
          const commonColumns = [
            {
              width: ColumnWidth.Action,
              title: '销售数量',
              key: 'summarySaleQty',
            },
            {
              width: ColumnWidth.Action,
              title: '销售金额',
              key: 'summaryDiscountTotalAmount',
            },
            {
              width: ColumnWidth.Action,
              title: '销售成本',
              key: 'summarySaleTotalCost',
            },
            ...commonGrossProfitColumns,
          ];
          return [
            ...billColumns,
            ...commonColumns.map((column) => ({
              ...column,
              ...blueHeaderStyle,
            })),
            {
              width: ColumnWidth.Action,
              title: '店铺',
              key: 'shopName',
            },
            {
              width: ColumnWidth.Action,
              title: '线上交易单号',
              key: 'resourceOnlineBillNo',
            },
            {
              width: ColumnWidth.Action,
              title: '内部订单号',
              key: 'resourceSaleOrderNo',
              render: (value: string) => {
                return value ? (
                  <OrderDetails saleOrderId={value} text={value} copyable />
                ) : null;
              },
            },
            {
              width: ColumnWidth.Action,
              title: '原始订单号',
              key: 'resourcePlatformBillNo',
            },
            {
              width: ColumnWidth.Action,
              title: '订单来源',
              key: 'srcChannelDesc',
            },
            {
              width: ColumnWidth.Action,
              title: '关联售后订单号',
              key: 'resourceBillNoList',
              render: (value: string[]) => {
                if (!value || value.length === 0) {
                  return null;
                }

                const saleOrderId = value.join(',');
                return (
                  <AfterSaleOrderDetail
                    saleOrderId={saleOrderId}
                    text={saleOrderId}
                    copyable
                  />
                );
              },
            },
            {
              width: ColumnWidth.Action,
              title: '关联销售退货单号',
              key: 'saleReturnBillList',
              render: (
                value: ResponseSaleReportDetailListData['saleReturnBillList'],
              ) => <SaleReturnBillListCell value={value} />,
            },
            {
              width: ColumnWidth.Action,
              title: '物流公司',
              key: 'logisticsCompanyName',
            },
            {
              width: ColumnWidth.Action,
              title: '物流单号',
              key: 'logisticsNo',
            },
          ];
        }
        default:
          return [];
      }
    },
    [commonGrossProfitColumns, goodColumns],
  );

  const bomSummaryTypeColumns = useMemo(
    () => ({
      type: 'select',
      key: 'bomSummaryType',
      formItemProps: {
        label: (
          <Text>
            组合统计方式
            <Tooltip
              placement="bottom"
              getPopupContainer={() =>
                document.querySelector('.sale-gross-profit-table' + type) ||
                document.body
              }
              title={bomStatisticsTypeTips.map((tip, index) => (
                <Flex key={index}>{tip}</Flex>
              ))}
            >
              <QuestionCircleOutlined className="ml-xxs cursor-pointer" />
            </Tooltip>
          </Text>
        ),
        name: 'bomSummaryType',
      },
      fieldProps: {
        placeholder: '请选择组合统计方式',
        options: enumToOptions(BomStatisticsTypeOptions),
        disabled: bomList === IsBomOption.仅普通商品,
      },
    }),
    [bomList, type],
  );

  const tableColumns: TableColumnType<ResponseSaleReportNetProfitAmountListData>[] =
    useMemo(
      () => [
        ...getTableColumnsByType(type),
        {
          width: ColumnWidth.Action,
          title: '操作',
          fixed: 'right',
          key: 'operation',
          needExport: false,
          render: (_, record) => {
            return (
              <Typography.Link
                onClick={() => handleToSaleDetailStatistics(record)}
              >
                查看明细
              </Typography.Link>
            );
          },
        },
      ],
      [type, getTableColumnsByType, handleToSaleDetailStatistics],
    );

  const searchColumns = useMemo(() => {
    if (type === SalesStatisticsDimensionType.商品) {
      return [...basicColumnsData, bomSummaryTypeColumns, ...searchColumnsData];
    }
    if (type === SalesStatisticsDimensionType.单据) {
      return [
        ...basicColumnsData,
        {
          type: 'batchInput',
          formItemProps: {
            label: '单据编号',
            name: 'noList',
          },
        },
        {
          type: 'collection',
          fieldProps: {
            nameOptions: [
              {
                type: 'batchInput',
                value: '内部订单号',
                fieldProps: {
                  showConfig: false,
                },
                formItemProps: {
                  label: '内部订单号',
                  name: 'resourceSaleOrderNoList',
                },
              },
              {
                type: 'batchInput',
                value: '原始订单号',
                fieldProps: {
                  showConfig: false,
                },
                formItemProps: {
                  label: '原始订单号',
                  name: 'resourcePlatformBillNoList',
                },
              },
              {
                type: 'batchInput',
                value: '线上交易单号',
                fieldProps: {
                  showConfig: false,
                },
                formItemProps: {
                  label: '线上交易单号',
                  name: 'resourceOnlineBillNoList',
                },
              },
              {
                type: 'batchInput',
                value: '关联售后订单号',
                fieldProps: {
                  showConfig: false,
                },
                formItemProps: {
                  label: '关联售后订单号',
                  name: 'resourceBillNoList',
                },
              },
              {
                type: 'batchInput',
                value: '关联销售退货单号',
                fieldProps: {
                  showConfig: false,
                },
                formItemProps: {
                  label: '关联销售退货单号',
                  name: 'saleReturnBillNoList',
                },
              },
            ],
          },
        },
        {
          type: 'batchInput',
          formItemProps: {
            label: '物流单号',
            name: 'logisticsNoList',
          },
        },
        {
          type: 'localSearchSelect',
          fieldProps: {
            allowClear: true,
            mode: 'multiple',
            maxTagCount: 1,
            options: srcChannelListOptions,
          },
          formItemProps: {
            label: '订单来源',
            name: 'srcChannelList',
          },
        },
        ...searchColumnsData,
        {
          key: 'salesManIdList',
          type: 'staffSelect',
          fieldProps: {
            allowClear: true,
            manual: true,
            placeholder: '请选择业务员',
            fieldNames: { label: 'label', value: 'value' },
            request: iacUserSelectInputMore,
          },
          formItemProps: {
            label: '业务员',
            name: 'salesManIdList',
          },
        },
        {
          type: 'cascader',
          key: 'departmentIdList',
          formItemProps: {
            label: '部门',
            name: 'departmentIdList',
          },
          fieldProps: {
            placeholder: '请选择部门',
            allowClear: true,
            changeOnSelect: true,
            fieldNames: { label: 'title', value: 'key' },
            options: departmentOptions,
          },
        },
      ];
    }
    return [...basicColumnsData, ...searchColumnsData];
  }, [
    type,
    basicColumnsData,
    searchColumnsData,
    departmentOptions,
    bomSummaryTypeColumns,
  ]);

  return {
    searchColumns,
    tableColumns,
    setBusinessTypes,
  } as const;
};
