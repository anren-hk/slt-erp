import { OrderMarkTag } from '@/pages/order/components/orderMarkTag/OrderMarkTag';
import { ColumnWidth, GoodsImage, type TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';

export const columns: TableColumnType<CommonRecord>[] = [
  {
    width: ColumnWidth.Remark,
    title: '标记',
    key: 'orderMarkList',
    render: (_, record) => {
      const { orderMarkList } = record || {};
      return <OrderMarkTag orderMarkList={orderMarkList} />;
    },
  },
  {
    width: 'common',
    title: '商品名称',
    key: 'goodsName',
  },
  {
    width: 'common',
    title: '图片',
    key: 'goodsPic',
    render: (_, record) => {
      const { goodsPic } = record || {};
      return goodsPic ? <GoodsImage src={goodsPic} size="small" /> : null;
    },
  },
  {
    width: 'common',
    title: '商品编码',
    key: 'goodsCode',
  },
  {
    width: 'common',
    title: '规格',
    key: 'skuName',
  },
  {
    width: 'common',
    title: '规格编码',
    key: 'skuCode',
  },
  {
    title: '数量',
    width: 'common',
    key: 'goodsNum',
  },
  {
    title: '销售单价',
    width: 'common',
    key: 'price',
  },
  {
    width: 'common',
    title: '销售金额',
    key: 'totalAmount',
  },
  {
    width: 'common',
    title: '采购单价',
    key: 'purchasePrice',
  },
  {
    width: 'common',
    title: '采购金额',
    key: 'purchaseAmount',
  },
];
