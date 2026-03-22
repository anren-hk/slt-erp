import { useCallback, useRef } from 'react';
import type { PaymentConfirmTipsModalProps } from './PaymentConfirmTipsModal.types';
import type { ModalRef } from '@slt/base-ui';

export const usePaymentConfirmTipsModal = (
  props: PaymentConfirmTipsModalProps,
) => {
  const { onReload } = props;
  const modalRef = useRef<ModalRef>(null);

  const handleShowModal = useCallback(() => {
    modalRef.current?.onOpen();
  }, []);

  const handleCancel = useCallback(() => {
    modalRef.current?.onClose();
  }, []);

  const handleClickBtn = useCallback(() => {
    handleCancel();
    onReload?.();
  }, [handleCancel, onReload]);

  return {
    modalRef,
    handleShowModal,
    handleCancel,
    handleClickBtn,
  };
};
