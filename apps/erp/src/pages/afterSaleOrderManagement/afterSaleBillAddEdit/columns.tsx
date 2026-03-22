import dayjs from 'dayjs';
import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth, Typography, Flex, GoodsImage } from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import { GoodsGiftTag } from '@/components/base';
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
export const getGoodsColumns = (props: {
  expandColumn?: TableColumnType<CommonRecord>;
}): TableColumnType<SaleBillDetailDTO>[] => {
  const { expandColumn } = props;
  return [
    ...[expandColumn || {}],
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
      dataIndex: 'goodsImage',
      key: 'goodsImage',
    },
    {
      width: ColumnWidth.Remark,
      title: '商品编码',
      dataIndex: 'spuCode',
      key: 'spuCode',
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
      width: ColumnWidth.Remark,
      title: '数量',
      dataIndex: 'goodsNum',
      key: 'goodsNum',
    },

    {
      width: ColumnWidth.Remark,
      title: '销售单价',
      dataIndex: 'costAmount',
      key: 'costAmount',
    },
    {
      width: ColumnWidth.Remark,
      title: '销售金额',
      dataIndex: 'discountCostAmount',
      key: 'discountCostAmount',
    },
    {
      width: ColumnWidth.Remark,
      title: '采购单价',
      dataIndex: 'costAmount',
      key: 'costAmount',
    },
    {
      width: ColumnWidth.Remark,
      title: '采购金额',
      dataIndex: 'costAmount',
      key: 'costAmount',
    },
  ];
};
