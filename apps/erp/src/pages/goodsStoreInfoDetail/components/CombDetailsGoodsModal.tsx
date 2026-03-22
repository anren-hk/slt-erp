import {
  Flex,
  FullSpin,
  Modal,
  msgError,
  Table,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import {
  basicGoodsCombinationDetailByIds,
  type BasicSubGoodsDTO,
} from '@slt/services';
import { useEffect, useMemo, useState } from 'react';

interface Props {
  id: string;
  selectedSkuId?: string;
  onOk: (sourceSkuId: string, sourceGoodsNo: string) => void;
}

export const CombDetailsGoodsModal = ({ id, selectedSkuId, onOk }: Props) => {
  const [selectedData, setSelectedData] = useState<BasicSubGoodsDTO>();

  const { data, isLoading, reload } = useQuery(
    basicGoodsCombinationDetailByIds({ ids: id }),
    {
      queryOptions: {
        enabled: false,
      },
    },
  );

  const dataSource = useMemo(
    () => data?.[0]?.goodsCombinationDetailVOList ?? [],
    [data],
  );

  const selectedRowKeys = useMemo(() => {
    // sourceSkuId 可能会存在重复的情况
    return selectedData?.id ? [selectedData.id] : [];
  }, [selectedData]);

  /**
   * 处理默认选中
   */
  useEffect(() => {
    if (dataSource.length) {
      if (selectedSkuId) {
        setSelectedData(
          dataSource.find((item) => item.sourceSkuId === selectedSkuId),
        );
      } else {
        setSelectedData(dataSource[0]);
      }
    }
  }, [dataSource, selectedSkuId]);

  const columns: TableColumnType<BasicSubGoodsDTO>[] = [
    {
      key: 'rowIndex',
      title: '序号',
      width: 40,
      render: (_, _record, index) => {
        return index + 1;
      },
    },
    {
      key: 'goodsNo',
      title: '商品编码',
    },
    {
      key: 'goodsName',
      title: '商品名称',
    },
    {
      key: 'goodsSkuNo',
      title: '规格编码',
    },
    {
      key: 'goodsSkuName',
      title: '规格名称',
    },
    {
      key: 'isbn',
      title: 'ISBN',
    },
    {
      key: 'bookName',
      title: '图书名称',
    },
    {
      key: 'publisherName',
      title: '出版社',
    },
    {
      key: 'author',
      title: '作者',
    },
  ];

  const handleBeforeTrigger = () => {
    void reload();

    return true;
  };

  const handleOk = (cb: () => void) => {
    if (!selectedData) {
      msgError('请选择');

      return;
    }

    onOk(selectedData.sourceSkuId!, selectedData.goodsNo!);
    cb();
  };

  return (
    <Modal
      type="edit"
      title="选择组合明细商品"
      size="xl"
      trigger={<Typography.Link>更换</Typography.Link>}
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
    >
      <Flex vertical gap={12}>
        <Flex>
          <Typography.Text ellipsis={{ tooltip: true }} className="flex-1">
            组合编码：{data?.[0].goodsNo}
          </Typography.Text>
          <Typography.Text ellipsis={{ tooltip: true }} className="flex-1">
            组合名称：{data?.[0].goodsName}
          </Typography.Text>
        </Flex>
        <Table
          id="goods-match-table"
          resizableHeader={false}
          columnsSetting={false}
          columns={columns}
          dataSource={dataSource}
          pagination={false}
          rowKey="id"
          rowSelection={{
            type: 'radio',
            selectedRowKeys,
            onChange: (_, selectedRows) => {
              setSelectedData(selectedRows[0]);
            },
          }}
        />
      </Flex>
      <FullSpin spinning={isLoading} />
    </Modal>
  );
};
