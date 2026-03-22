import { toNumber } from '@slt/base-utils';
import {
  Tag,
  TypographyV2,
  type TableColumnType,
  ColumnWidth,
} from '@slt/base-ui';
import { isNil } from 'lodash-es';
import { useMemo } from 'react';
import type { ExpandTableColumnType } from '../../type';
import { StockDetailModal } from '../stockDetailModal/StockDetailModal';
import { PLACEHOLDER, FieldCustomBusinessType } from '@slt/utils';
import { useFieldCustom } from '@/components/biz';
export const useExpandedRowColumns = (activeKey: string) => {
  const { columns: fieldCustomColumns } = useFieldCustom(
    FieldCustomBusinessType.商品,
  );
  const columns: TableColumnType<ExpandTableColumnType>[] = useMemo(() => {
    return [
      {
        width: 60,
        title: '序号',
        dataIndex: 'rowIndex',
        key: 'rowIndex',
        render: (_, _row, idx?: number) => (idx ?? 0) + 1,
      },
      {
        width: 'common',
        title: '商品编码',
        key: 'goodsNo',
        batchCopy: true,
        render: (value) =>
          value ? (
            <TypographyV2.Text copyable>{value}</TypographyV2.Text>
          ) : (
            PLACEHOLDER
          ),
      },
      { width: 'common', title: '商品名称', key: 'goodsName' },
      {
        width: 'common',
        title: '规格编码',
        key: 'goodsSkuNo',
        batchCopy: true,
        render: (value) =>
          value ? (
            <TypographyV2.Text copyable>{value}</TypographyV2.Text>
          ) : (
            PLACEHOLDER
          ),
      },
      {
        width: 'common',
        title: '规格名称',
        key: 'goodsSkuName',
      },
      {
        width: 'common',
        title: '供应商',
        key: 'supplierName',
        hidden: activeKey === 'ownCombination',
      },
      {
        width: 'number',
        title: '数量',
        key: 'goodsNum',
      },
      {
        width: 'number',
        title: '单价',
        key: 'unitPrice',
        render: (unitPrice: string) => {
          const num = toNumber(unitPrice);
          return !isNil(num) ? num.toFixed(2) : '';
        },
      },
      {
        width: 'number',
        title: '金额',
        key: 'amount',
        render: (amount: string) => {
          const num = toNumber(amount);
          return !isNil(num) ? num.toFixed(2) : '';
        },
      },
      {
        width: 'number',
        title: '分摊比例',
        key: 'apportionmentRatio',
        render: (apportionmentRatio: string) => {
          return (toNumber(apportionmentRatio) ?? 0).toFixed(2);
        },
      },
      {
        width: 'number',
        title: '实际库存',
        key: 'realStockNum',
        hidden: activeKey !== 'ownCombination',
        render: (realStockNum: number, record: ExpandTableColumnType) => {
          const { sourceSkuId, goodsNo, goodsName, goodsSkuName, goodsSkuNo } =
            record;
          if (!isNil(realStockNum)) {
            return (
              <StockDetailModal
                trigger={<TypographyV2.Link>{realStockNum}</TypographyV2.Link>}
                goodType="组合明细商品"
                id={sourceSkuId}
                showValues={{
                  goodsNo,
                  goodsName,
                  goodsSkuName,
                  goodsSkuNo,
                }}
              />
            );
          } else {
            return PLACEHOLDER;
          }
        },
      },
      {
        title: '可销售库存',
        key: 'saleStockNum',
        hidden: activeKey !== 'ownCombination',
      },
      {
        title: '可发货库存',
        key: 'deliverStockNum',
        hidden: activeKey !== 'ownCombination',
      },
      {
        title: '是否赠品',
        key: 'gift',
        render: (gift: number) => (gift ? '是' : '否'),
        width: 80,
      },
      {
        title: '标签',
        key: 'tagStr',
        hidden: activeKey !== 'ownCombination',
      },
      {
        title: 'ISBN',
        key: 'isbn',
        width: 120,
      },
      {
        title: '图书名称',
        key: 'bookName',
        width: 200,
      },
      {
        title: '出版社',
        key: 'publisherName',
        width: 120,
      },
      {
        title: '定价',
        key: 'pricingPrice',
        width: 120,
      },
      {
        title: '重量',
        key: 'weight',
        width: ColumnWidth.Remark,
        ellipsis: true,
      },
      {
        title: '固定成本价',
        key: 'referenceCost',
        width: ColumnWidth.Remark,
        ellipsis: true,
        hidden: activeKey !== 'ownCombination',
      },
      {
        title: '分销价',
        key: 'purchasePrice',
        width: ColumnWidth.Remark,
        ellipsis: true,
        hidden: activeKey === 'ownCombination',
      },
      {
        title: '最低售价',
        dataIndex: 'minimumPrice',
        key: 'minimumPrice',
        editable: false,
        width: ColumnWidth.Remark,
        ellipsis: true,
      },
      {
        title: '标准售价',
        dataIndex: 'standardPrice',
        key: 'standardPrice',
        editable: false,
        width: ColumnWidth.Remark,
        ellipsis: true,
      },
      {
        title: '基础分销价',
        dataIndex: 'basicDistributionPrice',
        key: 'basicDistributionPrice',
        editable: false,
        width: ColumnWidth.Remark,
        ellipsis: true,
        hidden: activeKey !== 'ownCombination',
      },
      ...(activeKey === 'ownCombination' ? fieldCustomColumns : []),
      {
        title: '商品状态',
        key: 'spuEnable',
        width: 'common',
        render: (spuEnable: number) =>
          spuEnable === 1 ? (
            <Tag color="success">启用</Tag>
          ) : (
            <Tag color="error">停用</Tag>
          ),
      },
    ];
  }, [activeKey, fieldCustomColumns]);
  return { columns };
};
