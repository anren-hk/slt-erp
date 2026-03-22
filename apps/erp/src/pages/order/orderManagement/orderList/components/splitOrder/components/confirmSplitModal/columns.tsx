import { GoodsInfo } from '@/pages/order/components/goodsInfo/GoodsInfo';
import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth } from '@slt/base-ui';
import type { ConfirmSplitDetailDTO } from '../../types';

export const getColumns = (): TableColumnType<ConfirmSplitDetailDTO>[] => {
  return [
    {
      width: ColumnWidth.Action,
      title: '商品信息',
      dataIndex: 'goodsInfo',
      key: 'goodsInfo',
      render: (_, record) => {
        const { goodsPic, goodsName } = record || {};
        return <GoodsInfo imgUrl={goodsPic} goodsName={goodsName} />;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '供应商',
      dataIndex: 'supplierName',
      key: 'supplierName',
    },
    {
      width: ColumnWidth.Action,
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
      width: ColumnWidth.Action,
      title: '规格编码',
      dataIndex: 'skuCode',
      key: 'skuCode',
    },
    {
      width: ColumnWidth.Number,
      title: '数量',
      dataIndex: 'splitMaxNum',
      key: 'splitMaxNum',
    },
  ];
};
