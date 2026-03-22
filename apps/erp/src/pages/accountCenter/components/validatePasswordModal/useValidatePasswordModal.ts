import { Form, type ModalRef } from '@slt/base-ui';
import type { ValidatePasswordModalProps } from './ValidatePasswordModal.types';
import { useCallback, useRef } from 'react';
import { encryptPayPwd } from '@slt/utils';
import { useMutation } from '@slt/net-query';
import { fundMemberCheckPayPassword } from '@slt/services';

export const useValidatePasswordModal = (props: ValidatePasswordModalProps) => {
  const { title, payAmount, onValidateSuccess, onForgetPassword } = props;

  const [form] = Form.useForm();
  const modalRef = useRef<ModalRef>(null);

  const { mutate: validatePassword, isMutating: validateLoading } = useMutation(
    fundMemberCheckPayPassword,
  );

  const handleShowModal = useCallback(() => {
    modalRef.current?.onOpen();
    form.resetFields();
  }, [form]);

  const handleCancel = useCallback(() => {
    modalRef.current?.onClose();
  }, []);

  const handleFinish = useCallback(
    async (value: { payPassword: string }) => {
      const encryptPassword = encryptPayPwd(value.payPassword);
      const res = await validatePassword({ payPassword: encryptPassword });
      if (res.success) {
        handleCancel();
        onValidateSuccess?.(encryptPassword);
      } else {
        form.resetFields();
      }
    },
    [form, handleCancel, onValidateSuccess, validatePassword],
  );

  return {
    title,
    form,
    validateLoading,
    modalRef,
    payAmount,
    handleFinish,
    handleShowModal,
    handleCancel,
    onForgetPassword,
  };
};
