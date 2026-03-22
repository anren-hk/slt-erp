import {
  Button,
  ExclamationCircleFilled,
  Flex,
  Modal,
  Typography,
} from '@slt/base-ui';
import type {
  PaymentConfirmTipsModalProps,
  PaymentConfirmTipsModalRef,
} from './PaymentConfirmTipsModal.types';
import { forwardRef, useImperativeHandle } from 'react';
import { usePaymentConfirmTipsModal } from './usePaymentConfirmTipsModal';

export const PaymentConfirmTipsModal = forwardRef<
  PaymentConfirmTipsModalRef,
  PaymentConfirmTipsModalProps
>((props, ref) => {
  const { modalRef, handleShowModal, handleCancel, handleClickBtn } =
    usePaymentConfirmTipsModal(props);

  useImperativeHandle(ref, () => ({
    showModal: handleShowModal,
    onCancel: handleCancel,
  }));

  return (
    <Modal
      type="edit"
      title=""
      ref={modalRef}
      closable={false}
      footer={() => (
        <Flex gap={8} justify="flex-end" align="center" className="w-full">
          <Button onClick={handleClickBtn}>付款遇到问题</Button>
          <Button type="primary" onClick={handleClickBtn}>
            已完成付款
          </Button>
        </Flex>
      )}
    >
      <Flex vertical>
        <Typography.Title level={4}>
          <ExclamationCircleFilled className="mr-xs text-[22px] text-warning" />
          请您在新打开的页面上完成付款
        </Typography.Title>
        <Typography.Text className="pl-[30px]">
          付款完成前请不要关闭窗口
        </Typography.Text>
        <Typography.Text className="pl-[30px]">
          完成付款后请根据您的情况点击下面的按钮
        </Typography.Text>
      </Flex>
    </Modal>
  );
});
