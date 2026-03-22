import { GoodsGiftTag } from '@/components/base';
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth, Flex, Typography } from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import { basicSupplierMerchantSelectInputMore } from '@slt/services';
import type { SearchParams } from '../type';
import { createCostAuthColumn } from '@/utils/globalAuth';

export const getPurchaseColumns = (props: {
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
      title: '供应商',
      dataIndex: 'supplierName',
      key: 'supplierName',
    },
    {
      width: ColumnWidth.Remark,
      title: '仓库',
      dataIndex: 'warehouseName',
      key: 'warehouseName',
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
      dataIndex: 'departmentName',
      key: 'departmentName',
    },
    {
      width: ColumnWidth.Remark,
      title: '单据备注',
      dataIndex: 'remark',
      key: 'remark',
    },
  ];
};

export const getPurchaseSearchColumns = (
  searchParams: SearchParams[],
): QueryFormListItem[] => {
  const supplierId =
    searchParams?.filter((el) => el.filedName === 'supplierId')[0] || {};
  const warehouseId =
    searchParams?.filter((el) => el.filedName === 'warehouseId')[0] || {};
  return [
    {
      type: 'input',
      formItemProps: {
        label: '单据编号',
        name: 'billNo',
      },
    },
    {
      type: 'supplierSelect',
      fieldProps: {
        allowClear: true,
        fieldNames: { label: 'label', value: 'value' },
        request: basicSupplierMerchantSelectInputMore,
        disabled: supplierId?.disabled,
        params: {
          enable: true,
        },
        initialValue: supplierId?.filedValue,
      },
      formItemProps: {
        label: '供应商名称',
        name: 'supplierId',
      },
    },
    {
      type: 'warehouseSelect',
      fieldProps: {
        allowClear: true,
        fieldNames: { label: 'label', value: 'value' },
        params: {
          enable: true,
          filterOwnerEnableWarehouse: true,
        },
        disabled: warehouseId?.disabled,
      },
      formItemProps: {
        label: '仓库',
        name: 'warehouseId',
      },
    },
  ];
};

export const getPurchaseGoodsColumns = (props: {
  expandColumn?: TableColumnType<CommonRecord>;
  costVisible: boolean;
}): TableColumnType<SaleBillDetailDTO>[] => {
  const { expandColumn, costVisible } = props;
  return [
    // 采购订单只能添加自有商品，此处不需要组合展开收起列
    // ...[expandColumn || {}],
    {
      width: 60,
      title: '序号',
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
      render: (_: unknown, record: any) => {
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
      width: ColumnWidth.Remark,
    },
    {
      title: '出版社',
      key: 'publisherName',
      dataIndex: 'publisherName',
      width: ColumnWidth.Remark,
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
      width: ColumnWidth.Remark,
    },
    {
      width: ColumnWidth.Remark,
      title: '预定数量',
      dataIndex: 'purchaseQty',
      key: 'purchaseQty',
    },
    {
      width: ColumnWidth.Remark,
      title: '未入库数量',
      dataIndex: 'waitStorageQty',
      key: 'waitStorageQty',
    },
    {
      width: ColumnWidth.Remark,
      title: '已入库数量',
      dataIndex: 'inStorageQty',
      key: 'inStorageQty',
    },
    createCostAuthColumn(
      {
        width: ColumnWidth.Remark,
        title: '折后单价',
        dataIndex: 'discountCostAmount',
        key: 'discountCostAmount',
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
