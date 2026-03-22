import { type DescriptionsProps, type ModalRef } from '@slt/base-ui';
import type { SubmitConfirmModalProps } from './SubmitConfirmModal.types';
import { useCallback, useRef, useState } from 'react';

export const useSubmitConfirmModal = (props: SubmitConfirmModalProps) => {
  const { pageForm, onSubmitConfirm } = props;

  const [items, setItems] = useState<DescriptionsProps['items']>([]);

  const modalRef = useRef<ModalRef>(null);

  const handleShowModal = useCallback(() => {
    modalRef.current?.onOpen();
    const { mainBank, enterpriseName, bankAccountNo, province, city, subBank } =
      pageForm.getFieldsValue();

    const newItems: DescriptionsProps['items'] = [
      {
        key: '1',
        label: '开户银行',
        children: mainBank.label,
      },
      {
        key: '2',
        label: '企业名称',
        children: enterpriseName,
      },
      {
        key: '3',
        label: '银行账号',
        children: bankAccountNo,
      },
      {
        key: '4',
        label: '开户银行所在省',
        children: province.key,
      },
      {
        key: '5',
        label: '开户银行所在市',
        children: city.key,
      },
      {
        key: '6',
        label: '开户银行支行名称',
        children: subBank.key,
      },
    ];

    setItems(newItems);
  }, [pageForm]);

  const handleCancel = useCallback(() => {
    modalRef.current?.onClose();
  }, []);

  const handleOk = useCallback(() => {
    handleCancel();
    onSubmitConfirm();
  }, [handleCancel, onSubmitConfirm]);

  return {
    items,
    modalRef,
    handleShowModal,
    handleCancel,
    handleOk,
  };
};
