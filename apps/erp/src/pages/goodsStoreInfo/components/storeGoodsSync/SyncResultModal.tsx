import {
  AntdTable,
  Button,
  Flex,
  Modal,
  msgSuccess,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { copyToClipboard } from '@slt/base-utils';
import type { ValidateBOSItem } from '@slt/services';
import { useCallback } from 'react';

interface Props {
  open: boolean;
  dataSource: ValidateBOSItem[];
  onClose: () => void;
  syncTotal: number;
}

export const SyncResultModal = (props: Props) => {
  const { open, dataSource, onClose, syncTotal } = props;

  const columns: TableColumnType<ValidateBOSItem>[] = [
    {
      title: '序号',
      key: 'rowIndex',
      width: 60,
      render: (_, record, index) => index + 1,
    },
    {
      title: '店铺商品ID',
      key: 'platformItemId',
      dataIndex: 'platformItemId',
    },
    {
      title: '店铺商品编码',
      key: 'code',
      dataIndex: 'code',
    },
    {
      title: '店铺商品名称',
      key: 'platformItemName',
      dataIndex: 'platformItemName',
    },
    {
      title: '失败原因',
      key: 'message',
      render: (_, record) => {
        return <Typography.Text>{record?.messages?.[0]}</Typography.Text>;
      },
    },
  ];

  const handleCopyItemCodes = useCallback(() => {
    const codes = dataSource?.map((item) => item?.code).join('\n') || '';
    copyToClipboard(codes).then(() => {
      msgSuccess('复制店铺商品编码成功');
    });
  }, [dataSource]);

  const handleCopyItemIds = useCallback(() => {
    const ids =
      dataSource?.map((item) => item?.platformItemId).join('\n') || '';
    copyToClipboard(ids).then(() => {
      msgSuccess('复制店铺商品ID成功');
    });
  }, [dataSource]);

  return (
    <Modal
      type="edit"
      size="xl"
      title="同步结果"
      open={open}
      footer={() => (
        <Flex gap={8} justify="end">
          <Button onClick={onClose}>关闭</Button>
          <Button onClick={handleCopyItemCodes}>复制店铺商品编码</Button>
          <Button onClick={handleCopyItemIds}>复制店铺商品ID</Button>
        </Flex>
      )}
      onOk={onClose}
      onCancel={onClose}
    >
      <Flex vertical gap={8} className="w-full">
        <Typography.Text>以下店铺商品同步失败</Typography.Text>
        <AntdTable
          id="sync-goods-fail-table"
          columns={columns}
          dataSource={dataSource}
          scroll={{ y: '50vh' }}
          pagination={false}
        />
      </Flex>
    </Modal>
  );
};
