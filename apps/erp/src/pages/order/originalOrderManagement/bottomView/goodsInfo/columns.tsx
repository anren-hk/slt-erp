import { GiftTag } from '@/pages/order/components/giftTag/GiftTag';
import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth, Flex, GoodsImage, Typography } from '@slt/base-ui';
import { toNumber } from '@slt/base-utils';
import type { MallOrderGoodsListResult } from '@slt/services';
import {
  OrderSourceTypeEnum,
  PlatformInfoMap,
  type PlatformTypeEnum,
} from '@slt/utils';

export const getColumns = (obj?: {
  linkToShopGoodsDetail: (id: string) => void;
  /**平台类型 */
  platformType?: PlatformTypeEnum;
  /**订单来源 */
  srcChannel?: OrderSourceTypeEnum;
}): TableColumnType<MallOrderGoodsListResult>[] => {
  const { platformType, srcChannel, linkToShopGoodsDetail } = obj || {};
  return [
    {
      width: 'rowIndex',
      dataIndex: 'rowIndex',
      key: 'rowIndex',
      render: (_, record, idx) => idx + 1,
    },
    {
      width: ColumnWidth.Action,
      title: '店铺商品名称',
      dataIndex: 'platformGoodsName',
      key: 'platformGoodsName',
      render: (text, record) => {
        const { giftFlag, platformGoodsId } = record;
        return (
          <Flex align="center">
            <GiftTag show={!!giftFlag} />
            {platformGoodsId &&
            platformType &&
            PlatformInfoMap[platformType] &&
            srcChannel === OrderSourceTypeEnum['平台下载'] ? (
              <Typography.Link
                ellipsis
                className="!mb-0"
                onClick={() => linkToShopGoodsDetail?.(platformGoodsId)}
              >
                {text}
              </Typography.Link>
            ) : (
              <Typography.Text ellipsis className="!mb-0">
                {text}
              </Typography.Text>
            )}
          </Flex>
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '图片',
      dataIndex: 'platformGoodsPicUrl',
      key: 'platformGoodsPicUrl',
      render: (text: string) => {
        return text ? <GoodsImage size="small" src={text} /> : null;
      },
    },
    {
      width: ColumnWidth.Action,
      title: '店铺商品编码',
      dataIndex: 'platformGoodsCode',
      key: 'platformGoodsCode',
    },
    {
      width: ColumnWidth.Action,
      title: '店铺商品ID',
      dataIndex: 'platformGoodsId',
      key: 'platformGoodsId',
    },
    {
      width: ColumnWidth.Action,
      title: '店铺规格编码',
      dataIndex: 'platformSkuCode',
      key: 'platformSkuCode',
    },
    {
      width: ColumnWidth.Action,
      title: '店铺规格ID',
      dataIndex: 'platformSkuId',
      key: 'platformSkuId',
    },
    {
      width: ColumnWidth.Action,
      title: '店铺商品规格',
      dataIndex: 'platformGoodsSpec',
      key: 'platformGoodsSpec',
    },
    {
      width: ColumnWidth.Remark,
      title: '数量',
      dataIndex: 'goodsNum',
      key: 'goodsNum',
      render: (val) => toNumber(val),
    },
    {
      width: ColumnWidth.Remark,
      title: '原销售价',
      dataIndex: 'price',
      key: 'price',
    },
    {
      width: ColumnWidth.Remark,
      title: '商品优惠',
      dataIndex: 'shopDiscountAmount',
      key: 'shopDiscountAmount',
    },
    {
      width: ColumnWidth.Remark,
      title: '销售金额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
    },
    {
      width: ColumnWidth.Remark,
      title: '线上子订单状态',
      dataIndex: 'orderStatusCaption',
      key: 'orderStatusCaption',
    },
    {
      width: ColumnWidth.Remark,
      title: '退款状态',
      dataIndex: 'refundStatusCaption',
      key: 'refundStatusCaption',
    },
    {
      width: ColumnWidth.Action,
      title: '线上子订单号',
      dataIndex: 'extGoodsOriginalId',
      key: 'extGoodsOriginalId',
    },
    {
      width: ColumnWidth.Action,
      title: '原始订单号',
      dataIndex: 'extOriginalId',
      key: 'extOriginalId',
    },
    {
      width: ColumnWidth.Remark,
      title: '物流公司',
      dataIndex: 'logisticsName',
      key: 'logisticsName',
    },
    {
      width: ColumnWidth.Action,
      title: '快递单号',
      dataIndex: 'logisticsNo',
      key: 'logisticsNo',
    },
    {
      width: ColumnWidth.Action,
      title: '发货时间',
      dataIndex: 'deliveryTime',
      key: 'deliveryTime',
    },
    {
      width: ColumnWidth.Action,
      title: '截至发货时间',
      dataIndex: 'deadlineDeliveryTime',
      key: 'deadlineDeliveryTime',
    },
    {
      width: ColumnWidth.Remark,
      title: '达人名称',
      dataIndex: 'talentName',
      key: 'talentName',
    },
    {
      width: ColumnWidth.Remark,
      title: '达人ID',
      dataIndex: 'talentId',
      key: 'talentId',
    },
  ];
};
