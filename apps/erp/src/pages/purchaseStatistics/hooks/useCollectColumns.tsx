import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { ColumnWidth, GoodsImage, Typography } from '@slt/base-ui';
import { type BizTableColumnType, type QueryFormListItem } from '@slt/biz-ui';
import { type ResponsePurchaseCollectStatisticsData } from '@slt/services';
import { useCallback, useMemo } from 'react';
import {
  GoodsQueryType,
  PurchaseStatisticsDimensionType,
  type RequestPurchaseHeaderStatisticsFormData,
} from '../types';
import {
  BillTypeEnum,
  enumToOptions,
  TenantQueryNamePrintingType,
  WarehouseTypeEnum,
} from '@slt/utils';
import { GoodsSkuDistributionType } from '@/components/biz';
import { cloneDeep } from 'lodash-es';
import { useOpenTaxRate } from '@/store/system';

type UseCollectColumnsOptions = {
  type: PurchaseStatisticsDimensionType;
  searchData?: RequestPurchaseHeaderStatisticsFormData;
};

const commonColumns = [
  {
    width: ColumnWidth.Action,
    title: '采购数量',
    key: 'purchaseQty',
  },
  {
    width: ColumnWidth.Action,
    title: '退货数量',
    key: 'returnQty',
  },
  {
    width: ColumnWidth.Action,
    title: '采购合计数量',
    key: 'purchaseTotalQty',
  },
  {
    width: ColumnWidth.Action,
    title: '采购金额',
    key: 'purchaseAmount',
  },
  {
    width: ColumnWidth.Action,
    title: '退货金额',
    key: 'returnAmount',
  },
  {
    width: ColumnWidth.Action,
    title: '采购合计金额',
    key: 'purchaseTotalAmount',
  },
  {
    width: ColumnWidth.Action,
    title: '采购均价',
    key: 'purchaseCostAmount',
  },
];
/** 商品 */
const goodColumns: BizTableColumnType<ResponsePurchaseCollectStatisticsData>[] =
  [
    {
      width: ColumnWidth.Action,
      title: '图片',
      key: 'image',
      render: (url: string) => <GoodsImage src={url} size="small" />,
    },
    {
      width: ColumnWidth.Action,
      title: '商品名称',
      key: 'goodsName',
    },
    {
      width: ColumnWidth.Action,
      title: '商品编码',
      key: 'goodsNo',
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
  ];
/** 供应商 */
const supplierColumns = [
  {
    width: ColumnWidth.Action,
    title: '供应商名称',
    key: 'supplierName',
  },
  {
    width: ColumnWidth.Action,
    title: '供应商编码',
    key: 'supplierCode',
  },
];
/** 仓库 */
const warehouseColumns = [
  {
    width: ColumnWidth.Action,
    title: '仓库名称',
    key: 'warehouseName',
  },
  {
    width: ColumnWidth.Action,
    title: '仓库编码',
    key: 'warehouseCode',
  },
];

const searchTimeColumn: QueryFormListItem = {
  type: 'rangePicker',
  key: 'inquiryTimeRange',
  formItemProps: {
    label: '查询时间',
    name: 'inquiryTimeRange',
  },
  fieldProps: {
    needMinDate: true,
    placeholder: '请选择时间范围',
    format: 'YYYY-MM-DD HH:mm:ss',
    allowClear: true,
    showTime: true,
    fieldNames: {
      start: 'startTime',
      end: 'endTime',
    },
  },
};
const searchWarehouseColumn: QueryFormListItem = {
  key: 'warehouseId',
  type: 'warehouseTableSelect',
  formItemProps: {
    label: '仓库',
    name: 'warehouseId',
  },
  fieldProps: {
    labelInValue: true,
    placeholder: '请选择仓库',
    manual: true,
  },
};
const searchSupplierColumn: QueryFormListItem = {
  type: 'supplierTableSelect',
  key: 'supplierId',
  formItemProps: {
    label: '供应商',
    name: 'supplierId',
  },
  fieldProps: {
    manual: true,
    placeholder: '请选择供应商',
    labelInValue: true,
    params: {
      merchantSupplierTypeList: [
        TenantQueryNamePrintingType.普通供应商,
        TenantQueryNamePrintingType.出版社,
      ],
    },
  },
};
const searchGoodsColumn: QueryFormListItem = {
  type: 'goodsTableSelect',
  key: 'skuIds',
  fieldProps: {
    showDisabled: true,
    labelInValue: true,
    acceptGoodsTabs: [GoodsSkuDistributionType['商品']],
  },
  formItemProps: { label: '商品', name: 'skuIds' },
};

export const useCollectColumns = (options: UseCollectColumnsOptions) => {
  const { type, searchData } = options;
  const { openTab } = useOpenTab();
  const openTaxRate = useOpenTaxRate();
  /** 单据 */
  const receiptColumns: BizTableColumnType<ResponsePurchaseCollectStatisticsData>[] =
    useMemo(
      () => [
        {
          width: 'billNo',
          title: '单据编号',
          key: 'billNo',
        },
        {
          width: 'time',
          title: '单据日期',
          key: 'billDateTime',
        },
        {
          title: '单据类型',
          key: 'billTypeText',
        },
        {
          title: '仓库',
          key: 'warehouseName',
        },
        {
          title: '供应商',
          key: 'supplierName',
        },
        {
          title: '商品种类数',
          key: 'skuNum',
        },
        {
          title: '采购总数',
          key: 'num',
        },
        {
          title: '税额',
          key: 'taxAmount',
          hidden: !openTaxRate,
        },
        {
          title: '折后不含税金额',
          key: 'taxDiscountTotalAmount',
          hidden: !openTaxRate,
        },
        {
          title: '单据折前金额',
          key: 'totalAmount',
          hidden: openTaxRate,
        },
        {
          title: '单据折后金额',
          key: 'taxDiscountTotalAmount',
          hidden: openTaxRate,
        },
        {
          title: '单据含税金额',
          key: 'totalAmount',
          hidden: !openTaxRate,
        },
        {
          title: '折后含税金额',
          key: 'discountTotalAmount',
          hidden: !openTaxRate,
        },

        {
          title: '本单应付',
          key: 'billPayable',
        },
        {
          title: '本单付/收款',
          key: 'paymentAmount',
        },
        {
          title: '本单欠款',
          key: 'billArrears',
        },
        {
          title: '本单重量',
          key: 'totalWeight',
        },
        {
          title: '外部单号',
          key: 'extOriginalId',
        },
        {
          title: '业务员',
          key: 'salesManName',
        },
        {
          title: '单据备注',
          key: 'remark',
        },
        {
          title: '创建来源',
          key: 'billCreateTypeText',
        },
        {
          width: 'time',
          title: '创建时间',
          key: 'gmtCreate',
        },
      ],
      [openTaxRate],
    );

  const handleToSaleDetailStatistics = useCallback(
    (record: ResponsePurchaseCollectStatisticsData) => {
      const searchParams = cloneDeep(searchData) || {};
      switch (type) {
        case PurchaseStatisticsDimensionType.规格:
          searchParams.skuIds = [
            { label: record.goodsName, value: record.skuId },
          ];
          break;
        case PurchaseStatisticsDimensionType.仓库:
          searchParams.warehouseId = {
            label: record.warehouseName,
            value: record.warehouseId,
          };
          break;
        case PurchaseStatisticsDimensionType.供应商:
          searchParams.supplierId = {
            label: record.supplierName,
            value: record.supplierId,
          };
          break;
        default:
          break;
      }

      delete searchParams.reportType;

      openTab(routerMap.purchaseDetailStatistics.route, {
        tabSearch: searchParams,
      });
    },
    [type, openTab, searchData],
  );

  const getTableColumnsByType = useCallback(
    (
      type: PurchaseStatisticsDimensionType,
    ): BizTableColumnType<ResponsePurchaseCollectStatisticsData>[] => {
      switch (type) {
        case PurchaseStatisticsDimensionType.规格: {
          return [...goodColumns, ...commonColumns];
        }
        case PurchaseStatisticsDimensionType.供应商:
          return [...supplierColumns, ...commonColumns];
        case PurchaseStatisticsDimensionType.仓库:
          return [...warehouseColumns, ...commonColumns];
        case PurchaseStatisticsDimensionType.单据:
          return [...receiptColumns];
        default:
          return [];
      }
    },
    [receiptColumns],
  );

  const getSearchColumnsByType = useCallback(
    (type: PurchaseStatisticsDimensionType): QueryFormListItem[] => {
      switch (type) {
        case PurchaseStatisticsDimensionType.规格:
          return [
            searchTimeColumn,
            searchGoodsColumn,
            {
              key: 'goodsStatus',
              type: 'select',
              formItemProps: {
                label: '商品状态',
                name: 'goodsStatus',
              },
              fieldProps: {
                options: [
                  { label: '启用', value: 1 },
                  { label: '停用', value: 0 },
                ],
              },
            },
            searchWarehouseColumn,
            searchSupplierColumn,
          ];
        case PurchaseStatisticsDimensionType.供应商:
          return [
            searchTimeColumn,
            searchSupplierColumn,
            {
              key: 'supplierStatus',
              type: 'select',
              formItemProps: {
                label: '供应商状态',
                name: 'supplierStatus',
              },
              fieldProps: {
                options: [
                  { label: '启用', value: 1 },
                  { label: '停用', value: 0 },
                ],
              },
            },
            searchGoodsColumn,
            searchWarehouseColumn,
          ];
        case PurchaseStatisticsDimensionType.仓库:
          return [
            searchTimeColumn,
            searchWarehouseColumn,
            searchGoodsColumn,
            searchSupplierColumn,
            {
              key: 'warehouseStatus',
              type: 'select',
              formItemProps: {
                label: '仓库状态',
                name: 'warehouseStatus',
              },
              fieldProps: {
                options: [
                  { label: '启用', value: 1 },
                  { label: '停用', value: 0 },
                ],
              },
            },
            {
              key: 'warehouseTypeList',
              type: 'select',
              formItemProps: {
                label: '仓库类型',
                name: 'warehouseTypeList',
              },
              fieldProps: {
                mode: 'multiple',
                options: enumToOptions(WarehouseTypeEnum),
              },
            },
          ];
        case PurchaseStatisticsDimensionType.单据:
          return [
            searchTimeColumn,
            {
              type: 'input',
              key: 'billNo',
              formItemProps: {
                label: '单据编号',
                name: 'billNo',
              },
            },
            {
              type: 'select',
              key: 'billTypes',
              formItemProps: {
                label: '单据类型',
                name: 'billTypes',
              },
              fieldProps: {
                allowClear: true,
                maxTagCount: 'responsive',
                mode: 'multiple',
                options: enumToOptions(BillTypeEnum).filter(
                  (option) =>
                    option.value === BillTypeEnum['采购入库单'] ||
                    option.value === BillTypeEnum['采购退货单'],
                ),
              },
            },
            {
              key: 'warehouseIds',
              type: 'warehouseTableSelect',
              formItemProps: {
                label: '仓库',
                name: 'warehouseIds',
              },
              fieldProps: {
                maxTagCount: 'responsive',
                mode: 'multiple',
                labelInValue: true,
                placeholder: '请选择仓库',
                manual: true,
              },
            },
            {
              type: 'supplierTableSelect',
              key: 'supplierIds',
              formItemProps: {
                label: '供应商',
                name: 'supplierIds',
              },
              fieldProps: {
                maxTagCount: 'responsive',
                mode: 'multiple',
                manual: true,
                placeholder: '请选择供应商',
                labelInValue: true,
                params: {
                  merchantSupplierTypeList: [
                    TenantQueryNamePrintingType.普通供应商,
                    TenantQueryNamePrintingType.出版社,
                  ],
                },
              },
            },
            {
              type: 'select',
              key: 'goodsQueryType',
              formItemProps: {
                label: '组合统计方式',
                name: 'goodsQueryType',
              },
              fieldProps: {
                allowClear: false,
                options: enumToOptions(GoodsQueryType),
              },
            },
          ];
        default:
          return [];
      }
    },
    [],
  );

  const tableColumns: BizTableColumnType<ResponsePurchaseCollectStatisticsData>[] =
    useMemo(
      () => [
        ...getTableColumnsByType(type),
        {
          width: ColumnWidth.Action,
          title: '操作',
          fixed: 'right',
          key: 'operation',
          hidden: type === PurchaseStatisticsDimensionType.单据,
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
      [getTableColumnsByType, handleToSaleDetailStatistics, type],
    );
  const searchColumns = useMemo(
    () => getSearchColumnsByType(type),
    [getSearchColumnsByType, type],
  );

  return {
    searchColumns,
    tableColumns,
  } as const;
};
