import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
import { useOpenTaxRate } from '@/store/system';
import { ColumnWidth, type TableColumnType } from '@slt/base-ui';
import { BillBusinessType, BillTypeEnum, PLACEHOLDER } from '@slt/utils';
import { isNil } from 'lodash-es';
import { useMemo } from 'react';

type Props = {
  /** 单据类型 */
  billType: BillTypeEnum;
  /** 单据业务类型 */
  businessType?: BillBusinessType;
  /** 供应商名称 */
  supplierName?: string;
  /** 组合商品展开收起列 */
  expandColumn?: TableColumnType<SaleBillDetailDTO>;
};

/** 销售类单据列表 商品子列表columns */
export const useSalesBillDetailGoodsColumns = (props: Props) => {
  const { billType, expandColumn, businessType, supplierName } = props;
  const openTaxRate = useOpenTaxRate();

  /** 展示采购相关字段 */
  const showPurchaseColumns = useMemo(
    () =>
      (billType === BillTypeEnum.销售出库单 &&
        businessType !== BillBusinessType.销售出库单供销) ||
      (billType === BillTypeEnum.销售退货单 &&
        businessType !== BillBusinessType.销售退货单供销退货),
    [billType, businessType],
  );

  const basicColumns: TableColumnType<SaleBillDetailDTO>[] = useMemo(
    () => [
      ...(expandColumn ? [expandColumn] : []),
      {
        width: ColumnWidth.Remark,
        title: '商品编码',
        dataIndex: 'goodsCode',
        key: 'goodsCode',
      },
      {
        width: ColumnWidth.Remark,
        title: '商品名称',
        dataIndex: 'goodsName',
        key: 'goodsName',
      },
      {
        width: ColumnWidth.Remark,
        title: '规格编码',
        dataIndex: 'skuCode',
        key: 'skuCode',
      },
      {
        width: ColumnWidth.Remark,
        title: '规格名称',
        dataIndex: 'skuName',
        key: 'skuName',
      },
      {
        width: ColumnWidth.Remark,
        title: 'ISBN',
        dataIndex: 'isbn',
        key: 'isbn',
      },
      {
        width: ColumnWidth.Remark,
        title: '出版社',
        key: 'publisherName',
        dataIndex: 'publisherName',
      },
      {
        width: ColumnWidth.Number,
        title: '定价',
        dataIndex: 'pricingPrice',
        key: 'pricingPrice',
      },
      {
        width: ColumnWidth.Remark,
        title: '品牌',
        key: 'brandName',
        dataIndex: 'brandName',
      },
      {
        width: ColumnWidth.Remark,
        title: '数量',
        dataIndex: 'saleQty',
        key: 'saleQty',
      },
      {
        width: ColumnWidth.Remark,
        title: openTaxRate ? '含税单价' : '折前单价',
        dataIndex: 'costAmount',
        key: 'costAmount',
      },
      {
        width: ColumnWidth.Remark,
        title: openTaxRate ? '含税金额' : '折前金额',
        dataIndex: 'totalAmount',
        key: 'totalAmount',
      },
      {
        width: ColumnWidth.Remark,
        title: '折扣',
        dataIndex: 'discount',
        key: 'discount',
      },
      {
        width: ColumnWidth.Remark,
        title: '优惠分摊',
        dataIndex: 'detailDiscountAmount',
        key: 'detailDiscountAmount',
      },
      ...(showPurchaseColumns
        ? [
            {
              width: ColumnWidth.Remark,
              title: '供应商',
              dataIndex: 'supplierName',
              key: 'supplierName',
              render: () => supplierName,
            },
            {
              width: ColumnWidth.Remark,
              title: '采购单价',
              dataIndex: 'purchaseCostAmount',
              key: 'purchaseCostAmount',
            },
            {
              width: ColumnWidth.Remark,
              title: '采购金额',
              dataIndex: 'purchaseTotalAmount',
              key: 'purchaseTotalAmount',
            },
          ]
        : []),
      {
        width: ColumnWidth.Remark,
        title: '商城扣费',
        dataIndex: 'changeAmount',
        key: 'changeAmount',
      },
      {
        width: ColumnWidth.Remark,
        title: openTaxRate ? '折后含税单价' : '折后单价',
        dataIndex: 'discountCostAmount',
        key: 'discountCostAmount',
      },
      {
        width: ColumnWidth.Remark,
        title: openTaxRate ? '折后含税金额' : '折后金额',
        dataIndex: 'goodsDiscountTotalAmount',
        key: 'goodsDiscountTotalAmount',
      },
      ...(openTaxRate
        ? [
            {
              width: ColumnWidth.Remark,
              title: '税率',
              dataIndex: 'tax',
              key: 'tax',
              render: (_: string, record: SaleBillDetailDTO) =>
                record?.isBom || isNil(record?.tax) ? PLACEHOLDER : record.tax,
            },
            {
              width: ColumnWidth.Remark,
              title: '税额',
              dataIndex: 'taxAmount',
              key: 'taxAmount',
            },
            {
              width: ColumnWidth.Remark,
              title: '折后不含税单价',
              dataIndex: 'taxDiscountCostAmount',
              key: 'taxDiscountCostAmount',
            },
            {
              width: ColumnWidth.Remark,
              title: '折后不含税金额',
              dataIndex: 'taxDiscountTotalAmount',
              key: 'taxDiscountTotalAmount',
            },
          ]
        : []),
      ...(billType === BillTypeEnum.销售退货单
        ? [
            {
              width: ColumnWidth.Action,
              title: '出库单号',
              dataIndex: 'returnBillNo',
              key: 'returnBillNo',
            },
          ]
        : []),
      {
        width: ColumnWidth.Action,
        title: '明细备注',
        dataIndex: 'detailRemark',
        key: 'detailRemark',
      },
    ],
    [expandColumn, openTaxRate, showPurchaseColumns, billType, supplierName],
  );

  return {
    basicColumns,
  };
};
