import { Flex, Modal, Typography, Checkbox } from '@slt/base-ui';
import { forwardRef, useCallback, useImperativeHandle, useState } from 'react';
import type { AuditConfirmModalRef } from './types';

type Props = {
  onOk: (data: {
    afterConfirmPushSupplierOrCloudWarehouse?: boolean;
  }) => void | Promise<void>;
};

/**
 * @description 审核提示
 * @author hyi
 * @date 2025-04-25
 */
export const AuditConfirmModal = forwardRef<AuditConfirmModalRef, Props>(
  (props, ref) => {
    const { onOk } = props;
    const [
      afterConfirmPushSupplierOrCloudWarehouse,
      setPushSupplierOrCloudWarehouse,
    ] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    // afterConfirmPushSupplierOrCloudWarehouse
    const showModal = useCallback(() => {
      setPushSupplierOrCloudWarehouse(false);
      setModalOpen(true);
    }, []);
    const [loading, setLoading] = useState(false);
    const closeModal = useCallback(() => {
      setPushSupplierOrCloudWarehouse(false);
      setModalOpen(false);
    }, []);

    const onModalOk = useCallback(async () => {
      setLoading(true);
      await onOk({ afterConfirmPushSupplierOrCloudWarehouse });
      setLoading(false);
    }, [onOk, afterConfirmPushSupplierOrCloudWarehouse]);

    useImperativeHandle(ref, () => ({ showModal, closeModal }));

    return (
      <Modal
        open={modalOpen}
        title="审核售后单"
        type="edit"
        size="m"
        destroyOnClose
        onCancel={closeModal}
        onOk={onModalOk}
        confirmLoading={loading}
      >
        <Flex vertical gap={16}>
          <Typography.Text className="font-bold text-base">
            不同类型售后单审核处理结果
          </Typography.Text>
          <Flex vertical gap={4} className="text-text-secondary">
            <Flex align="center" gap={4}>
              <div className="h-[12px] w-[4px] bg-primary" />
              <Typography.Text className="font-bold text-base">
                【仅退款】【退货退款】【拒收退货】：
              </Typography.Text>
            </Flex>
            <Typography.Text className="text-text-secondary">
              审核后表示同意退款，退款状态=已同意退款待支付，需后期在对账时去付款才代表退款完成。
            </Typography.Text>
          </Flex>
          <Flex vertical gap={4}>
            <Flex align="center" gap={4}>
              <div className="h-[12px] w-[4px] bg-primary" />
              <Typography.Text className="font-bold text-base">
                【换货】【补发】：
              </Typography.Text>
            </Flex>
            <Typography.Text className="text-text-secondary">
              审核后系统自动生成换货、补发订单。
            </Typography.Text>
          </Flex>
          <Flex vertical gap={4}>
            <Flex align="center" gap={4}>
              <Typography.Text className="font-bold text-base">
                审核售后单，不会把售后单推送到供应商/云仓，若需要，请勾选下方选项
              </Typography.Text>
            </Flex>
            <Typography.Text className="text-text-secondary">
              <Checkbox
                value={afterConfirmPushSupplierOrCloudWarehouse}
                onChange={() =>
                  setPushSupplierOrCloudWarehouse(
                    !afterConfirmPushSupplierOrCloudWarehouse,
                  )
                }
              >
                审核成功后，把需要推送的售后单同时推送给供应商/云仓
              </Checkbox>
            </Typography.Text>
          </Flex>
        </Flex>
      </Modal>
    );
  },
);
