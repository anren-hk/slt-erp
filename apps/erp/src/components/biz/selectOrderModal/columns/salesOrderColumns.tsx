import { GoodsGiftTag } from '@/components/base';
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth, Flex, GoodsImage, Typography } from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import { iacUserSelectInputMore } from '@slt/services';
import dayjs from 'dayjs';

export const SalesBillColumns = (props: {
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
      title: '业务类型',
      dataIndex: 'businessTypeText',
      key: 'businessTypeText',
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
      width: ColumnWidth.Action,
      title: '原始单号',
      dataIndex: 'resourcePlatformBillNo',
      key: 'resourcePlatformBillNo',
    },

    {
      width: ColumnWidth.Action,
      title: '系统单号',
      dataIndex: 'resourceBillNo',
      key: 'resourceBillNo',
    },
    {
      width: ColumnWidth.Remark,
      title: '店铺',
      dataIndex: 'shopName',
      key: 'shopName',
    },
    {
      width: ColumnWidth.Remark,
      title: '客户',
      dataIndex: 'consumerName',
      key: 'consumerName',
    },
    {
      width: ColumnWidth.Remark,
      title: '仓库',
      dataIndex: 'warehouseName',
      key: 'warehouseName',
    },
    {
      width: ColumnWidth.Remark,
      title: '单据备注',
      dataIndex: 'remark',
      key: 'remark',
    },
    {
      width: ColumnWidth.Remark,
      title: '业务员',
      dataIndex: 'salesManName',
      key: 'salesManName',
    },
  ];
};

export const SalesBillSearchColumns = (): QueryFormListItem[] => {
  return [
    {
      type: 'rangePicker',
      fieldProps: {
        needMinDate: true,
        fieldNames: {
          start: 'billDateTimeStart',
          end: 'billDateTimeEnd',
        },
        showTime: {
          defaultValue: [
            dayjs('00:00:00', 'HH:mm:ss'),
            dayjs('23:59:59', 'HH:mm:ss'),
          ],
        },
      },
      formItemProps: {
        label: '单据日期',
        name: 'billDateTime',
        initialValue: [
          dayjs().startOf('day').subtract(6, 'd'),
          dayjs().endOf('day'),
        ],
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '单据/订单编号',
        name: 'no',
      },
    },
    {
      type: 'staffSelect',
      fieldProps: {
        mode: 'multiple',
        fieldNames: { label: 'label', value: 'value' },
        request: iacUserSelectInputMore,
      },
      formItemProps: {
        label: '业务员',
        name: 'salesManIdList',
      },
    },
    {
      type: 'shopSelect',
      fieldProps: {
        mode: 'multiple',
      },
      formItemProps: {
        label: '店铺',
        name: 'shopIdList',
      },
    },
  ];
};
export const SalesBillGoodsColumns = (props: {
  expandColumn?: TableColumnType<CommonRecord>;
}): TableColumnType<SaleBillDetailDTO>[] => {
  const { expandColumn } = props;
  return [
    ...[expandColumn || {}],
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
      title: '图片',
      dataIndex: 'goodsImg',
      key: 'goodsImg',
      render: (value) => {
        return value ? <GoodsImage src={value} size="small" /> : null;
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
      title: '规格编码',
      dataIndex: 'skuCode',
      key: 'skuCode',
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
      width: ColumnWidth.Remark,
      title: '销售数量',
      dataIndex: 'saleQty',
      key: 'saleQty',
    },
    {
      width: ColumnWidth.Remark,
      title: '未退回数量',
      dataIndex: 'returnableNum',
      key: 'returnableNum',
    },
    {
      width: ColumnWidth.Remark,
      title: '已退回数量',
      dataIndex: 'returnNum',
      key: 'returnNum',
    },

    {
      width: ColumnWidth.Remark,
      title: '单价',
      dataIndex: 'discountCostAmount',
      key: 'discountCostAmount',
    },
    {
      width: ColumnWidth.Remark,
      title: '销售金额',
      dataIndex: 'discountTotalAmount',
      key: 'discountTotalAmount',
    },
    {
      width: ColumnWidth.Remark,
      title: '明细备注',
      dataIndex: 'remark',
      key: 'remark',
    },
  ];
};
