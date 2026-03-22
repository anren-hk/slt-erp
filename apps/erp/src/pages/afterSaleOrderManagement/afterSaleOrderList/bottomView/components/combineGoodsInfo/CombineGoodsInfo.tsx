import { Button, ColumnWidth, GoodsImage, Modal, Table } from '@slt/base-ui';
import { useMemo, useState } from 'react';

/**组合商品详情 */
export const CombineGoodsInfo = () => {
  const [visible, setVisible] = useState(false);

  const showModal = () => {
    setVisible(true);
  };

  const handleCancel = () => {
    setVisible(false);
  };

  const columns = useMemo(() => {
    return [
      {
        width: ColumnWidth.Remark,
        title: '图片',
        dataIndex: 'logisticsName',
        key: 'logisticsName',
        render: () => {
          return <GoodsImage size="small" />;
        },
      },
      {
        width: ColumnWidth.Remark,
        title: '规格编码',
        dataIndex: 'logisticsName',
        key: 'logisticsName',
      },
      {
        width: ColumnWidth.Remark,
        title: '商品名称',
        dataIndex: 'logisticsName',
        key: 'logisticsName',
      },
      {
        width: ColumnWidth.Remark,
        title: '规格',
        dataIndex: 'logisticsName',
        key: 'logisticsName',
      },
      {
        width: ColumnWidth.Remark,
        title: '销售价',
        dataIndex: 'logisticsName',
        key: 'logisticsName',
      },
      {
        width: ColumnWidth.Remark,
        title: '数量',
        dataIndex: 'logisticsName',
        key: 'logisticsName',
      },
    ];
  }, []);

  return (
    <>
      <Button onClick={showModal}>组</Button>
      <Modal
        type="edit"
        size="m"
        title="组合详情"
        open={visible}
        footer={false}
        onCancel={handleCancel}
      >
        <Table columns={columns} dataSource={[]} pagination={false} />
      </Modal>
    </>
  );
};
