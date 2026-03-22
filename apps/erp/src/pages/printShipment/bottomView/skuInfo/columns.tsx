import { CombinedGoodsModal } from '@/components/biz';
import { GiftTag } from '@/pages/order/components/giftTag/GiftTag';
import { OrderMarkTag } from '@/pages/order/components/orderMarkTag/OrderMarkTag';
import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth, Flex, GoodsImage, Typography } from '@slt/base-ui';
import type { SaleOrderGoodsDetailDTO } from '@slt/services';

export const getColumns = (): TableColumnType<SaleOrderGoodsDetailDTO>[] => {
  return [
    {
      width: 'rowIndex',
      dataIndex: 'rowIndex',
      key: 'rowIndex',
      render: (_, record, idx: number) => (
        <Typography.Text className="w-full text-center">
          {idx + 1}
        </Typography.Text>
      ),
    },
    {
      width: ColumnWidth.Remark,
      title: '标记',
      dataIndex: 'orderMarkList',
      key: 'orderMarkList',
      render: (_, record) => {
        const { orderMarkList } = record || {};
        return <OrderMarkTag orderMarkList={orderMarkList} />;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '商品名称',
      dataIndex: 'goodsName',
      key: 'goodsName',
      render: (_, record) => {
        const { goodsName, giftFlag, combine, goodsId } = record || {};
        return (
          <Flex align="center">
            <GiftTag show={!!giftFlag} />
            {combine && goodsId ? <CombinedGoodsModal id={goodsId} /> : null}
            <Typography.Text ellipsis title={goodsName}>
              {goodsName}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '图片',
      dataIndex: 'goodsPic',
      key: 'goodsPic',
      render: (_, record) => {
        const { goodsPic } = record || {};
        return goodsPic ? <GoodsImage src={goodsPic} size="small" /> : null;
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
      title: '规格',
      dataIndex: 'skuName',
      key: 'skuName',
    },
    {
      width: ColumnWidth.Remark,
      title: '规格编码',
      dataIndex: 'skuCode',
      key: 'skuCode',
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
      title: '商品备注',
      width: ColumnWidth.Remark,
      key: 'goodsRemarks',
      dataIndex: 'goodsRemarks',
    },
    {
      title: '数量',
      width: ColumnWidth.Remark,
      key: 'goodsNum',
    },
    {
      width: ColumnWidth.Remark,
      title: '销售金额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
    },
    {
      width: ColumnWidth.Remark,
      title: '线上交易单号',
      dataIndex: 'extOriginalId',
      key: 'extOriginalId',
    },
    {
      width: ColumnWidth.Remark,
      title: '原始订单号',
      dataIndex: 'sourceExtOriginalId',
      key: 'sourceExtOriginalId',
    },
    {
      width: ColumnWidth.Remark,
      title: '重量',
      dataIndex: 'weight',
      key: 'weight',
    },
    {
      width: ColumnWidth.Remark,
      title: '店铺商品名称',
      dataIndex: 'platformGoodsName',
      key: 'platformGoodsName',
    },
    {
      width: ColumnWidth.Remark,
      title: '店铺商品编码',
      dataIndex: 'platformGoodsCode',
      key: 'platformGoodsCode',
    },
    {
      width: ColumnWidth.Remark,
      title: '店铺商品规格',
      dataIndex: 'platformSkuName',
      key: 'platformSkuName',
    },
    {
      width: ColumnWidth.Remark,
      title: '店铺规格编码',
      dataIndex: 'platformSkuCode',
      key: 'platformSkuCode',
    },
    {
      width: ColumnWidth.Remark,
      title: '店铺商品ID',
      dataIndex: 'platformGoodsId',
      key: 'platformGoodsId',
    },
    {
      width: ColumnWidth.Remark,
      title: '店铺规格ID',
      dataIndex: 'platformSkuId',
      key: 'platformSkuId',
    },
    {
      width: ColumnWidth.Time,
      title: '截止发货时间',
      dataIndex: 'deadlineDeliveryTime',
      key: 'deadlineDeliveryTime',
    },
  ];
};

export const summaryData = [
  {
    key: 'goodsNum',
  },
  {
    key: 'totalAmount',
    needDecimals: 2,
  },
];
