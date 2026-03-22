import { type DescriptionsProps, type ModalRef } from '@slt/base-ui';
import type { SubmitConfirmModalProps } from './SubmitConfirmModal.types';
import { useCallback, useRef, useState } from 'react';

export const useSubmitConfirmModal = (props: SubmitConfirmModalProps) => {
  const { pageForm, onSubmitConfirm } = props;

  const [items, setItems] = useState<DescriptionsProps['items']>([]);

  const modalRef = useRef<ModalRef>(null);

  const handleShowModal = useCallback(() => {
    modalRef.current?.onOpen();
    const {
      licenseDate,
      idCardDate,
      enterpriseName,
      enterpriseLicenseCode,
      legalPersonRealName,
      legalPersonCardNo,
      savingAccountCode,
      beneficiary,
    } = pageForm.getFieldsValue();

    const newItems: DescriptionsProps['items'] = [
      {
        key: '1',
        label: '企业名称',
        children: enterpriseName,
      },
      {
        key: '2',
        label: '营业执照号',
        children: enterpriseLicenseCode,
      },
      {
        key: '3',
        label: '执照有效期',
        children: `${licenseDate.start} ~ ${licenseDate.longValid ? '长期' : licenseDate.end}`,
      },
      {
        key: '4',
        label: '法人姓名',
        children: legalPersonRealName,
      },
      {
        key: '5',
        label: '法人身份证',
        children: legalPersonCardNo,
      },
      {
        key: '6',
        label: '证件有效期',
        children: `${idCardDate.start} ~ ${idCardDate.longValid ? '长期' : idCardDate.end}`,
      },
      {
        key: '7',
        label: '受益所有人',
        children: beneficiary,
      },
      {
        key: '8',
        label: '基本存款账户编号',
        children: savingAccountCode,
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
