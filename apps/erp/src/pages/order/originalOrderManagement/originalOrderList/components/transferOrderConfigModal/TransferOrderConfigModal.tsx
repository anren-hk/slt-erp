import {
  Flex,
  Form,
  Modal,
  SettingOutlined,
  Switch,
  Tooltip,
  Typography,
} from '@slt/base-ui';
import { useTransferOrderConfigModal } from './useTransferOrderConfigModal';

export const TransferOrderConfigModal = () => {
  const { form, isMutating, isUpdating, handleOk, handleInit } =
    useTransferOrderConfigModal();

  return (
    <>
      <Modal
        type="edit"
        size="s"
        title="转单配置"
        trigger={
          <Typography.Link authId="751" className="flex">
            <Tooltip title="转单配置">
              <SettingOutlined className="relative top-[-1px] mr-[2px] px-xs text-[16px]" />
            </Tooltip>
          </Typography.Link>
        }
        destroyOnClose
        confirmLoading={isUpdating}
        onOk={handleOk}
        onBeforeTrigger={handleInit}
      >
        <Form
          enableUnsavedWarning={false}
          name="transferOrderConfig"
          form={form}
          loading={isMutating}
        >
          <Flex vertical>
            <Form.Item
              label="自动转单"
              name="mallOrderTransfer"
              valuePropName="checked"
              style={{ marginBottom: 0 }}
            >
              <Switch />
            </Form.Item>
            <Typography.Text className="text-text-secondary">
              开启后，原始订单会自动转单进入订单处理
            </Typography.Text>
          </Flex>
          <Flex vertical className="pt-sm">
            <Form.Item
              label="已发货、交易成功和交易关闭订单不自动转单"
              name="mallOrderFinishNotTransfer"
              valuePropName="checked"
              style={{ marginBottom: 0 }}
            >
              <Switch />
            </Form.Item>
            <Typography.Text className="text-text-tertiary">
              开启后，如果订单初始状态为已发货、交易成功或交易关闭，订单不会自动转单到订单处理
            </Typography.Text>
          </Flex>
        </Form>
      </Modal>
    </>
  );
};
