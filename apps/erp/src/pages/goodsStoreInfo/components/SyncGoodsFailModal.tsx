import {
  Button,
  Flex,
  Modal,
  msgSuccess,
  Space,
  Table,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { copyToClipboard } from '@slt/base-utils';
import type { ValidateBOSItem } from '@slt/services';
import { useCallback } from 'react';

interface Props {
  scene?: 'goods' | 'combination';
  open: boolean;
  dataSource: ValidateBOSItem[];
  onClose: () => void;
}

export const SyncGoodsFailModal = (props: Props) => {
  const { scene = 'goods', open, dataSource, onClose } = props;

  const columns: TableColumnType<ValidateBOSItem>[] = [
    {
      title: scene === 'goods' ? '商品编码' : '组合编码',
      key: 'code',
    },
    {
      title: scene === 'goods' ? '商品名称' : '组合名称',
      key: 'name',
    },
    {
      title: '失败原因',
      key: 'message',
    },
  ];

  const handleCopyCombinationCodes = useCallback(() => {
    const codes = dataSource?.map((item) => item?.code).join('\n') || '';
    void copyToClipboard(codes).then(() => {
      msgSuccess(scene === 'goods' ? '复制商品编码成功' : '复制组合编码成功');
    });
  }, [dataSource, scene]);

  const footer = useCallback(() => {
    return (
      <Space>
        <Button key="close" onClick={onClose}>
          关闭
        </Button>
        <Button key="copy" onClick={handleCopyCombinationCodes}>
          {scene === 'goods' ? '复制商品编码' : '复制组合编码'}
        </Button>
      </Space>
    );
  }, [onClose, handleCopyCombinationCodes, scene]);

  return (
    <Modal
      type="edit"
      title="提示"
      open={open}
      footer={footer}
      onOk={onClose}
      onCancel={onClose}
    >
      <Flex vertical gap={8} className="w-full">
        <Typography.Text>以下商品同步失败</Typography.Text>
        <Table
          id="sync-goods-fail-table"
          resizableHeader={false}
          columnsSetting={false}
          columns={columns}
          dataSource={dataSource}
          scroll={{ y: '50vh' }}
          pagination={false}
        />
      </Flex>
    </Modal>
  );
};
