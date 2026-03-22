import {
  ColumnWidth,
  GoodsImage,
  Tag,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import type { SupplierPriceBookVO } from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';

const { Text } = Typography;

export const columns: TableColumnType<SupplierPriceBookVO>[] = [
  {
    width: ColumnWidth.RowIndex,
    title: '行号',
    dataIndex: 'rowIndex',
    key: 'rowIndex',
  },
  {
    width: ColumnWidth.Remark,
    title: '供应商名称',
    dataIndex: 'merchantCustomName',
    key: 'merchantCustomName',
  },
  {
    width: ColumnWidth.Remark,
    title: '供应商编码',
    dataIndex: 'merchantNo',
    key: 'merchantNo',
  },
  {
    width: ColumnWidth.Remark,
    title: '图片',
    dataIndex: 'skuPic',
    key: 'skuPic',
    render: (url: string) => {
      if (url) {
        return <GoodsImage size="small" key={url} src={url} />;
      }
    },
  },
  {
    width: ColumnWidth.Remark,
    title: '商品名称',
    dataIndex: 'spuName',
    key: 'spuName',
    render: (_, record) => {
      const { goodsType, spuName } = record;
      // TODO: yifeng 2025 08 14 临时使用，后面替换
      if (goodsType === 2) {
        return (
          <Text>
            <Tag color="blue">组合</Tag>
            <Text>{spuName || PLACEHOLDER}</Text>
          </Text>
        );
      } else {
        return <Text>{spuName || PLACEHOLDER}</Text>;
      }
    },
  },
  {
    width: ColumnWidth.Remark,
    title: '商品编码',
    dataIndex: 'spuNo',
    key: 'spuNo',
  },
  {
    width: ColumnWidth.Remark,
    title: '规格名称',
    dataIndex: 'skuName',
    key: 'skuName',
  },
  {
    width: ColumnWidth.Remark,
    title: '规格编码',
    dataIndex: 'skuNo',
    key: 'skuNo',
  },
];
