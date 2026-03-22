import {
  EyeOutlined,
  GoodsImage,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import type { TMProductByNameDTO } from '@slt/services';
import { ProductDetail } from './ProductDetail';
import { getValueByProductInfo, TmallProductInfo } from '../utils';

export const productResultColumns: TableColumnType<TMProductByNameDTO>[] = [
  {
    title: '序号',
    key: 'index',
    width: 'rowIndex',
    render: (_value, _record, index) => index + 1,
  },
  {
    title: 'ISBN',
    key: 'isbn',
    width: 120,
    render: (_value, record) => {
      return getValueByProductInfo(record, TmallProductInfo.ISBN);
    },
  },
  {
    title: '产品图片',
    key: 'image',
    width: 120,
    render: (_value, record) => {
      const { image } = record.dataSchemaValueMap;

      if (!image) {
        return;
      }

      return (
        <GoodsImage
          src={image}
          width={24}
          height={24}
          className="object-cover"
          preview={{
            mask: <EyeOutlined title="预览" />,
          }}
        />
      );
    },
  },
  {
    title: '书名',
    key: 'bookName',
    render: (_value, record) => {
      return getValueByProductInfo(record, TmallProductInfo.书名);
    },
  },
  {
    title: '是否是套餐',
    key: 'isPackage',
    width: 120,
    render: (_value, record) => {
      return getValueByProductInfo(record, TmallProductInfo.是否是套餐);
    },
  },
  {
    title: '定价',
    key: 'price',
    width: 120,
    render: (_value, record) => {
      return getValueByProductInfo(record, TmallProductInfo.定价);
    },
  },
  {
    title: '所属类目',
    key: 'categoryName',
    render: (_value, record) => {
      const categories = record.dataSchemaValueMap.category_link;
      return categories?.map((item) => item.categoryName).join('>');
    },
  },
  {
    title: '操作',
    key: 'action',
    width: 'action',
    fixed: 'right',
    render: (_value, record) => (
      <ProductDetail
        trigger={<Typography.Link>标品详情</Typography.Link>}
        data={record}
      />
    ),
  },
];
