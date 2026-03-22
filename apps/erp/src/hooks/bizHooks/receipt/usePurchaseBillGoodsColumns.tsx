import { useOpenTaxRate } from '@/store/system';
import { ColumnWidth, Typography, type TableColumnType } from '@slt/base-ui';
import type { PurchaseBillGoodsDTO } from '@slt/services';
import { BillTypeEnum, enumToOptions, PLACEHOLDER } from '@slt/utils';
import { isNil } from 'lodash-es';
import { useMemo } from 'react';

const billTypeOptions = enumToOptions(BillTypeEnum);

type Props = {
  billType: BillTypeEnum;
  expandColumn?: TableColumnType<PurchaseBillGoodsDTO>;
};

/** 采购类单据列表 商品子列表columns */
export const usePurchaseBillDetailGoodsColumns = (props: Props) => {
  const { billType, expandColumn } = props;
  const openTaxRate = useOpenTaxRate();

  const basicColumns: TableColumnType<PurchaseBillGoodsDTO>[] = useMemo(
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
        key: 'isbn',
        dataIndex: 'isbn',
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
        width: ColumnWidth.Number,
        title: '重量',
        key: 'weight',
        dataIndex: 'weight',
      },
      {
        width: ColumnWidth.Number,
        title: '总重量',
        key: 'totalWeight',
        dataIndex: 'totalWeight',
      },
      {
        width: ColumnWidth.Remark,
        title: '数量',
        dataIndex: 'purchaseQty',
        key: 'purchaseQty',
      },
      ...(billType === BillTypeEnum.采购订单
        ? [
            {
              width: ColumnWidth.Remark,
              title: '待入库数量',
              dataIndex: 'waitStorageQty',
              key: 'waitStorageQty',
            },
            {
              width: ColumnWidth.Remark,
              title: '已入库数量',
              dataIndex: 'inStorageQty',
              key: 'inStorageQty',
            },
          ]
        : []),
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
        title: openTaxRate ? '折后含税单价' : '折后单价',
        dataIndex: 'discountCostAmount',
        key: 'discountCostAmount',
      },
      {
        width: ColumnWidth.Remark,
        title: openTaxRate ? '折后含税金额' : '折后金额',
        dataIndex: 'discountTotalAmount',
        key: 'discountTotalAmount',
      },
      {
        width: 'number',
        title: '箱规',
        key: 'boxSpecs',
      },
      {
        width: 'number',
        title: '整箱数',
        key: 'boxNum',
      },
      {
        width: 'number',
        title: '散件数',
        key: 'partNum',
      },
      ...(openTaxRate
        ? [
            {
              width: ColumnWidth.Remark,
              title: '税率',
              dataIndex: 'tax',
              key: 'tax',
              render: (_: string, record: PurchaseBillGoodsDTO) =>
                record?.isBom || isNil(record?.tax) ? PLACEHOLDER : record?.tax,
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
      ...(billType === BillTypeEnum.采购退货单
        ? [
            {
              width: ColumnWidth.Action,
              title: '关联采购入库单',
              dataIndex: 'returnBillNo',
              key: 'returnBillNo',
            },
          ]
        : []),
      ...(billType === BillTypeEnum.采购入库单
        ? [
            {
              width: ColumnWidth.Action,
              title: '关联原单',
              dataIndex: 'resourceNo',
              key: 'resourceNo',
              render: (_: string, record: PurchaseBillGoodsDTO) => {
                const { resourceType, resourceNo } = record || {};
                const billTypeItem = billTypeOptions.find(
                  (item) => item?.value === resourceType,
                );
                if (!resourceNo) {
                  return <Typography.Text>{PLACEHOLDER}</Typography.Text>;
                }

                const label = billTypeItem?.label
                  ? `${billTypeItem?.label}：`
                  : '';
                const text = `${label}${resourceNo}`;
                return <Typography.Text title={text}>{text}</Typography.Text>;
              },
            },
          ]
        : []),
      {
        width: ColumnWidth.Action,
        title: '明细备注',
        dataIndex: 'remark',
        key: 'remark',
      },
    ],
    [billType, expandColumn, openTaxRate],
  );

  return { basicColumns };
};
