import {
  Button,
  EyeOutlined,
  Flex,
  GoodsImage,
  Modal,
  msgWarn,
  Table,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import type { TMProductByNameDTO } from '@slt/services';
import { useCallback, useMemo, useState } from 'react';
import { getValueByProductInfo, TmallProductInfo } from '../utils';
import { ProductDetail } from './ProductDetail';

export const SelectedProductsModal = (props: {
  data: TMProductByNameDTO[];
  onOk: (data: TMProductByNameDTO[]) => void;
}) => {
  const { data, onOk } = props;

  const [dataSource, setDataSource] = useState<TMProductByNameDTO[]>([]);
  const [selectedRows, setSelectedRows] = useState<TMProductByNameDTO[]>([]);

  const selectedRowKeys = useMemo(() => {
    return selectedRows.map((item) => item.dataSchemaValueMap.spuId);
  }, [selectedRows]);

  const handleDelete = useCallback((records: TMProductByNameDTO[]) => {
    setDataSource((prev) =>
      prev.filter(
        (item) =>
          !records.some(
            (record) =>
              record.dataSchemaValueMap.spuId === item.dataSchemaValueMap.spuId,
          ),
      ),
    );
  }, []);

  const columns: TableColumnType<TMProductByNameDTO>[] = useMemo(() => {
    return [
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
        width: 80,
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
        width: 120,
        render: (_value, record) => {
          return getValueByProductInfo(record, TmallProductInfo.书名);
        },
      },
      {
        title: '是否是套餐',
        key: 'isPackage',
        width: 80,
        render: (_value, record) => {
          return getValueByProductInfo(record, TmallProductInfo.是否是套餐);
        },
      },
      {
        title: '定价',
        key: 'price',
        width: 80,
        render: (_value, record) => {
          return getValueByProductInfo(record, TmallProductInfo.定价);
        },
      },
      {
        title: '所属类目',
        key: 'categoryName',
        width: 230,
        render: (_value, record) => {
          const categories = record.dataSchemaValueMap.category_link;
          return categories?.map((item) => item.categoryName).join('>');
        },
      },
      {
        title: '操作',
        key: 'action',
        width: 120,
        fixed: 'right',
        render: (_value, record) => (
          <Flex gap={8}>
            <ProductDetail
              trigger={<Typography.Link>标品详情</Typography.Link>}
              data={record}
            />
            <Typography.Link onClick={() => handleDelete([record])}>
              移除
            </Typography.Link>
          </Flex>
        ),
      },
    ];
  }, []);

  const handleBatchDelete = () => {
    if (!selectedRows.length) {
      msgWarn('请先选中一项');
    } else {
      handleDelete(selectedRows);
    }
  };

  const handleBeforeTrigger = () => {
    setSelectedRows([]);
    setDataSource(data);

    return true;
  };

  const handleOk = (cb: () => void) => {
    onOk(dataSource);
    cb();
  };

  return (
    <Modal
      trigger={<Typography.Link>查看全部</Typography.Link>}
      type="edit"
      title="已选标品"
      size="xl"
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
    >
      <Flex vertical gap={8}>
        <Flex>
          <Button onClick={handleBatchDelete}>批量删除</Button>
        </Flex>
        <Flex className="h-[300px]">
          <Table
            resizableHeader={false}
            columnsSetting={false}
            id="searchProductsResult"
            rowKey={(record) => record.dataSchemaValueMap.spuId}
            columns={columns}
            dataSource={dataSource}
            pagination={false}
            autoScrollY
            rowSelection={{
              type: 'checkbox',
              selectedRowKeys,
              onChange(_, selectedRows) {
                setSelectedRows(selectedRows);
              },
            }}
          />
        </Flex>
      </Flex>
    </Modal>
  );
};
