import { ColumnWidth, GoodsImage, TypographyV2 } from '@slt/base-ui';
import { DimensionTypeEnum } from '../types';
import { useMemo } from 'react';
import type { BizTableColumnType, QueryFormListItem } from '@slt/biz-ui';
import { GoodsSkuDistributionType } from '@/components/biz';
import type { StockInventoryReportPageQueryDTO } from '@slt/services';
import { enumToOptions, WarehouseTypeEnum } from '@slt/utils';
import { authIdsMap } from '@/constants/authIds';
import { CategoryTreeTypeEnum } from '@/constants/common';

type UseReportTableColumnsOptions = {
  type: DimensionTypeEnum;
  /** 跳转出入库明细 */
  handleToDetail: (record: StockInventoryReportPageQueryDTO) => void;
};

const commonColumns: BizTableColumnType<StockInventoryReportPageQueryDTO>[] = [
  {
    title: '图片',
    key: 'image',
    width: ColumnWidth.RowIndex,
    render: (url: string) => {
      if (!url) {
        return;
      }

      return <GoodsImage size="small" key={url} src={url} />;
    },
  },
  {
    width: ColumnWidth.Action,
    title: '商品名称',
    key: 'goodsSpuName',
  },
  {
    width: ColumnWidth.Action,
    title: '商品编码',
    key: 'goodsSpuNo',
  },
  {
    width: ColumnWidth.Action,
    title: '规格名称',
    key: 'goodsSkuName',
  },
  {
    width: ColumnWidth.Action,
    title: '规格编码',
    key: 'goodsSkuNo',
  },
  {
    width: ColumnWidth.Number,
    title: '此前库存余量',
    key: 'beforeStock',
  },
  {
    width: ColumnWidth.Number,
    title: '此前库存余额',
    key: 'beforeStockBalance',
  },
  {
    title: '入库业务',
    key: 'inboundBusiness',
    children: [
      {
        width: ColumnWidth.Number,
        title: '采购入库',
        key: 'purchaseInCount',
      },
      {
        width: ColumnWidth.Number,
        title: '采购入库金额',
        key: 'purchaseInAmount',
      },
      {
        width: ColumnWidth.Number,
        title: '销售退货',
        key: 'saleReturnCount',
      },
      {
        width: ColumnWidth.Number,
        title: '销售退货金额',
        key: 'saleReturnAmount',
      },
      {
        width: ColumnWidth.Number,
        title: '调拨入库',
        key: 'transferInCount',
      },
      {
        width: ColumnWidth.Number,
        title: '调拨入库金额',
        key: 'transferInAmount',
      },
      {
        width: ColumnWidth.Number,
        title: '其他入库',
        key: 'otherInCount',
      },
      {
        width: ColumnWidth.Number,
        title: '其他入库金额',
        key: 'otherInAmount',
      },
      {
        width: ColumnWidth.Number,
        title: '报溢',
        key: 'lossSpillInCount',
      },
      {
        width: ColumnWidth.Number,
        title: '报溢金额',
        key: 'lossSpillInAmount',
      },
    ],
  },
  {
    title: '出库业务',
    key: 'outboundBusiness',
    children: [
      {
        width: ColumnWidth.Number,
        title: '采购退货',
        key: 'purchaseReturnCount',
      },
      {
        width: ColumnWidth.Number,
        title: '采购退货金额',
        key: 'purchaseReturnAmount',
      },
      {
        width: ColumnWidth.Number,
        title: '销售出库',
        key: 'saleOutCount',
      },
      {
        width: ColumnWidth.Number,
        title: '销售出库金额',
        key: 'saleOutAmount',
      },
      {
        width: ColumnWidth.Number,
        title: '调拨出库',
        key: 'transferOutCount',
      },
      {
        width: ColumnWidth.Number,
        title: '调拨出库金额',
        key: 'transferOutAmount',
      },
      {
        width: ColumnWidth.Number,
        title: '其他出库',
        key: 'otherOutCount',
      },
      {
        width: ColumnWidth.Number,
        title: '其他出库金额',
        key: 'otherOutAmount',
      },
      {
        width: ColumnWidth.Number,
        title: '报损',
        key: 'lossSpillOutCount',
      },
      {
        width: ColumnWidth.Number,
        title: '报损金额',
        key: 'lossSpillOutAmount',
      },
    ],
  },
  {
    title: '调价业务',
    key: 'adjustmentBusiness',
    children: [
      {
        width: ColumnWidth.Number,
        title: '调价金额',
        key: 'adjustPriceAmount',
      },
    ],
  },
  {
    width: ColumnWidth.Number,
    title: '期末库存余量',
    key: 'afterStock',
  },
  {
    width: ColumnWidth.Number,
    title: '期末库存余额',
    key: 'afterStockBalance',
  },
];

const warehouseColumns = [
  {
    width: ColumnWidth.Action,
    title: '仓库',
    key: 'warehouseName',
  },
];

const searchColumns: QueryFormListItem[] = [
  {
    type: 'rangePicker',
    key: 'billDateTime',
    formItemProps: {
      label: '查询时间',
      name: 'billDateTime',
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
    type: 'goodsTableSelect',
    key: 'goodsSkuIdList',
    fieldProps: {
      showDisabled: true,
      multiple: true,
      labelInValue: true,
      acceptGoodsTabs: [GoodsSkuDistributionType['商品']],
    },
    formItemProps: {
      label: '商品',
      name: 'goodsSkuIdList',
    },
  },
  {
    key: 'warehouseIdList',
    type: 'warehouseTableSelect',
    fieldProps: {
      mode: 'multiple',
      labelInValue: true,
    },
    formItemProps: {
      label: '仓库',
      name: 'warehouseIdList',
    },
  },
  {
    key: 'warehouseType',
    type: 'select',
    formItemProps: {
      label: '仓库类型',
      name: 'warehouseType',
    },
    fieldProps: {
      options: enumToOptions(WarehouseTypeEnum),
    },
  },
  {
    key: 'warehouseCategoryId',
    type: 'merchantCreateCategorySelect',
    formItemProps: {
      label: '仓库分类',
      name: 'warehouseCategoryId',
    },
    fieldProps: {
      type: CategoryTreeTypeEnum.Warehouse,
      title: '仓库分类',
      showUnCategorized: true,
    },
  },
  {
    type: 'select',
    fieldProps: {
      options: [
        { label: '启用', value: true },
        { label: '停用', value: false },
      ],
    },
    formItemProps: {
      label: '商品状态',
      name: 'enable',
    },
  },
];

export const useReportTableColumns = ({
  type,
  handleToDetail,
}: UseReportTableColumnsOptions) => {
  const tableColumns = useMemo(() => {
    const columns: BizTableColumnType<StockInventoryReportPageQueryDTO>[] = [
      ...commonColumns,
      {
        title: '操作',
        key: 'action',
        fixed: 'right',
        ellipsis: false,
        render: (_, record) => {
          return (
            <TypographyV2.Link
              onClick={() => handleToDetail(record)}
              authId={authIdsMap.inventoryManagementReport.detail}
            >
              出入库明细
            </TypographyV2.Link>
          );
        },
      },
    ];
    if (type === DimensionTypeEnum.Sku) {
      return columns;
    }
    return columns.toSpliced(5, 0, ...warehouseColumns);
  }, [type, handleToDetail]);

  return {
    searchColumns,
    tableColumns,
  };
};
