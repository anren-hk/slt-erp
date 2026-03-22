import { GoodsGiftTag } from '@/components/base';
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth, Flex, Typography } from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import type { SearchParams } from '../type';
import { createCostAuthColumn } from '@/utils/globalAuth';

export const stockInventoryAllotInColumns = (props: {
  linkTo?: (id: string) => void;
}): TableColumnType<CommonRecord>[] => {
  const { linkTo } = props;
  return [
    {
      width: ColumnWidth.Time,
      title: '单据日期',
      dataIndex: 'billDateTime',
      key: 'billDateTime',
    },
    {
      width: ColumnWidth.Remark,
      title: '单据编号',
      dataIndex: 'billNo',
      key: 'billNo',
      render: (value, record) => {
        const { id } = record;
        return (
          <Typography.Text>
            {value}
            {/*//  onClick={() => linkTo?.(id)} */}
          </Typography.Text>
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '调入仓库',
      dataIndex: 'inWarehouseName',
      key: 'inWarehouseName',
    },
    {
      width: ColumnWidth.Remark,
      title: '调出仓库',
      dataIndex: 'outWarehouseName',
      key: 'outWarehouseName',
    },
    {
      title: '单据状态',
      dataIndex: 'billStatusText',
      key: 'billStatusText',
      width: ColumnWidth.Remark,
    },
    {
      width: ColumnWidth.Remark,
      title: '业务员',
      dataIndex: 'salesManName',
      key: 'salesManName',
    },
    {
      width: ColumnWidth.Remark,
      title: '部门',
      key: 'departmentName',
      dataIndex: 'departmentName',
    },
    {
      width: ColumnWidth.Remark,
      title: '单据备注',
      dataIndex: 'remark',
      key: 'remark',
    },
  ];
};

export const stockInventoryAllotInSearchColumns = (
  searchParams: SearchParams[],
): QueryFormListItem[] => {
  // const outWarehouseIdList =
  //   searchParams?.filter((el) => el.filedName === 'outWarehouseIdList')[0] ||
  //   {};
  return [
    {
      type: 'input',
      formItemProps: {
        label: '单据编号',
        name: 'billNo',
      },
    },
    {
      type: 'warehouseSelect',
      fieldProps: {
        maxTagCount: 'responsive',
        mode: 'multiple',
        allowClear: true,
        fieldNames: { label: 'label', value: 'value' },
        params: {
          enable: true,
          permission: false,
        },
      },
      formItemProps: {
        label: '出库仓库',
        name: 'outWarehouseIdList',
        // initialValue: outWarehouseIdList?.filedValue,
      },
    },
  ];
};
export const stockInventoryAllotInGoodsColumns = (props: {
  expandColumn?: TableColumnType<CommonRecord>;
  costVisible: boolean;
}): TableColumnType<SaleBillDetailDTO>[] => {
  const { expandColumn, costVisible } = props;

  return [
    // 调拨入库单关联调拨出库单，调拨出库单只能添加自有商品，此处不需要组合展开收起列
    // ...(expandColumn
    //   ? ([expandColumn] as TableColumnType<SaleBillDetailDTO>[])
    //   : []),
    {
      width: 60,
      title: '序号',
      dataIndex: 'rowIndex',
      key: 'rowIndex',
      render: (_, _row, idx?: number) => (idx ?? 0) + 1,
    },
    {
      width: ColumnWidth.Remark,
      title: '商品名称',
      dataIndex: 'goodsName',
      key: 'goodsName',
      render: (value, record) => {
        const { isGift = false } = record || {};
        return (
          <Flex align="center">
            {isGift ? <GoodsGiftTag /> : null}
            {value}
          </Flex>
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '商品编码',
      dataIndex: 'goodsCode',
      key: 'goodsCode',
    },
    {
      width: ColumnWidth.Remark,
      title: '规格名称',
      dataIndex: 'skuName',
      key: 'skuName',
      render: (_: unknown, record: SaleBillDetailDTO) => {
        const { skuImg, skuName } = record;
        return (
          <Flex gap={4}>
            {/* <GoodsImage size="small" key={skuImg} src={skuImg} /> */}
            <Typography.Text>{skuName || '-'}</Typography.Text>
          </Flex>
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '规格编码',
      dataIndex: 'skuCode',
      key: 'skuCode',
    },
    {
      title: 'ISBN',
      key: 'isbn',
      dataIndex: 'isbn',
      width: 120,
    },
    {
      title: '出版社',
      key: 'publisherName',
      dataIndex: 'publisherName',
      width: 120,
    },
    {
      width: ColumnWidth.Number,
      title: '定价',
      dataIndex: 'pricingPrice',
      key: 'pricingPrice',
    },
    {
      title: '品牌',
      key: 'brandName',
      dataIndex: 'brandName',
      width: 120,
    },
    {
      width: ColumnWidth.Remark,
      title: '出库数量',
      dataIndex: 'num',
      key: 'num',
    },
    {
      width: ColumnWidth.Remark,
      title: '未入库数量',
      dataIndex: 'outNum',
      key: 'outNum',
      render: (_: unknown, record: SaleBillDetailDTO) => {
        const { num, inNum } = record;
        return <span>{(Number(num) - Number(inNum)).toFixed(2)}</span>;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '已入库数量',
      dataIndex: 'inNum',
      key: 'inNum',
    },
    createCostAuthColumn(
      {
        width: ColumnWidth.Remark,
        title: '成本单价',
        dataIndex: 'costAmount',
        key: 'costAmount',
      },
      costVisible,
    ),
    {
      width: ColumnWidth.Remark,
      title: '明细备注',
      dataIndex: 'remark',
      key: 'remark',
    },
  ];
};
