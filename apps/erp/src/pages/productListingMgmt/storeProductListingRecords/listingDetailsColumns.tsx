import { GoodsImage, type TableColumnType, Typography } from '@slt/base-ui';
import {
  type ItemListingOperateRecordDetail,
  type ShopItemOperationRecord,
} from '@slt/services';
import { OperationType } from './ListingDetailsModal';

const { Text } = Typography;

export const getDefaultColumns = (
  operationType: number,
): TableColumnType<ItemListingOperateRecordDetail>[] => {
  const operateText = OperationType[operationType];
  return [
    {
      title: '主图',
      key: 'mainUrl',
      render: (value: string) => {
        if (value) {
          return <GoodsImage size="small" key={value} src={value} />;
        }
        return null;
      },
    },
    {
      title: '店铺商品编码',
      key: 'platformItemNo',
    },
    {
      title: '店铺商品名称',
      key: 'platformItemName',
    },
    {
      title: '本地商品编码',
      key: 'goodsSpuNo',
    },
    {
      title: '本地商品名称',
      key: 'goodsSpuName',
    },
    {
      title: '状态',
      key: 'status',
      render: (value) =>
        value === 1 ? (
          <Text type="success">{operateText}成功</Text>
        ) : (
          <Text type="danger">{operateText}失败</Text>
        ),
    },
    {
      title: '失败原因',
      key: 'errorMsg',
      render: (value) => (
        <Text
          ellipsis={{
            tooltip: {
              title: value,
            },
          }}
        >
          {value}
        </Text>
      ),
    },
  ];
};

export const editSpecCodeColumns: TableColumnType<ShopItemOperationRecord>[] = [
  {
    title: '店铺商品ID',
    key: 'platformItemId',
  },
  {
    title: '店铺商品编码',
    key: 'platformItemNo',
  },
  {
    title: '店铺商品名称',
    key: 'platformItemName',
  },
  {
    title: '店铺规格ID',
    key: 'platformSkuId',
  },
  {
    title: `店铺规格名称`,
    key: 'platformSkuName',
  },
  {
    title: '原店铺规格编码',
    key: 'platformSkuNoBefore',
  },
  {
    title: '修改后',
    key: 'platformSkuNoAfter',
  },
  {
    title: '状态',
    key: 'status',
    render: (value) => {
      return (
        <Text className={`${value ? 'text-success' : 'text-error'}`}>
          {value ? '成功' : '失败'}
        </Text>
      );
    },
  },
  {
    title: '失败原因汇总',
    key: 'errorMsg',
    render: (value) => (
      <Text
        ellipsis={{
          tooltip: {
            title: value,
          },
        }}
      >
        {value}
      </Text>
    ),
  },
];
