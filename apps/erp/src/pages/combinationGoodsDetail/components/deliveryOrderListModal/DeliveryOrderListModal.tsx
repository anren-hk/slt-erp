import { useCallback, useMemo } from 'react';
import {
  Alert,
  Button,
  Flex,
  Modal,
  msgSuccess,
  Space,
  Table,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { copyToClipboard, type CommonRecord } from '@slt/base-utils';

type Props = {
  btnLoading?: boolean;
  /**内部订单号 */
  orderIdList: string[];
  visible: boolean;
  handleOk: () => void;
  handleCancel: () => void;
};

export const DeliveryOrderListModal = (props: Props) => {
  const { orderIdList, visible, btnLoading, handleOk, handleCancel } = props;

  const handleCopy = useCallback(async () => {
    if (orderIdList?.length) {
      await copyToClipboard(orderIdList?.join('\n'));
      msgSuccess('复制成功');
    }
  }, [orderIdList]);

  const columns: TableColumnType<CommonRecord>[] = useMemo(() => {
    return [
      {
        title: '序号',
        key: 'index',
        width: 60,
        render: (value, record, index) => index + 1,
      },
      {
        title: '内部订单号',
        key: 'orderId',
        width: 'action',
      },
    ];
  }, []);

  const footer = useCallback(() => {
    return (
      <Space className="mt-sm flex justify-end">
        <Button key="cancel" onClick={handleCancel}>
          取消
        </Button>
        <Button key="copy" onClick={handleCopy}>
          复制订单号
        </Button>
        <Button
          key="save"
          type="primary"
          onClick={handleOk}
          loading={btnLoading}
        >
          继续保存
        </Button>
      </Space>
    );
  }, [btnLoading, handleCancel, handleCopy, handleOk]);

  const dataSource = useMemo(() => {
    return orderIdList?.map((item) => {
      return {
        orderId: item,
      };
    });
  }, [orderIdList]);

  return (
    <Modal
      title="提示"
      open={visible}
      type="view"
      size="l"
      destroyOnClose
      onCancel={handleCancel}
      onOk={handleOk}
      footer={footer}
    >
      <Alert
        type="warning"
        showIcon
        message="当前组合商品存在发货中订单，本次修改对发货中订单不生效"
        description={
          <Typography.Text className="text-text-secondary">
            如果需要取最新的组合明细，需要反审核订单重新审核
          </Typography.Text>
        }
        className="!p-xs"
      />
      <Flex className="my-xs">
        发货中订单列表
        <Typography.Text className="text-text-secondary">
          （只展示200行，超出请到订单处理手动查询）
        </Typography.Text>
      </Flex>
      <Table
        id="1758593988"
        key="orderId"
        dataSource={dataSource}
        columns={columns}
        scroll={{ y: 300 }}
        virtual
        pagination={false}
      />
    </Modal>
  );
};
