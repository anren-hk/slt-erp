import { useCallback, useRef, useState } from 'react';
import type { FinanceOperateResultModalProps } from './FinanceOperateResultModal.types';
import type { ModalRef } from '@slt/base-ui';

export const useFinanceOperateSuccessModal = (
  props: FinanceOperateResultModalProps,
) => {
  const { onClose, ...rest } = props;

  const [result, setResult] = useState<boolean>();
  const modalRef = useRef<ModalRef>(null);

  const handleShowModal = useCallback((value = true) => {
    modalRef.current?.onOpen();
    setResult(value);
  }, []);

  const handleCancelModal = useCallback(() => {
    modalRef.current?.onClose();
  }, []);

  const handleClose = useCallback(() => {
    handleCancelModal();
    onClose?.();
  }, [handleCancelModal, onClose]);

  return {
    ...rest,
    result,
    modalRef,
    handleShowModal,
    handleCancelModal,
    handleClose,
  };
};
