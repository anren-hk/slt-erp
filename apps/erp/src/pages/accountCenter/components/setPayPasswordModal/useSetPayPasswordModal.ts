import { useCallback, useRef } from 'react';
import { useMutation } from '@slt/net-query';
import { fundMemberAddPayPassword } from '@slt/services';
import { encryptPayPwd } from '@slt/utils';
import { Form, msgSuccess, type ModalRef } from '@slt/base-ui';
import type {
  SetPayPasswordFormValues,
  SetPayPasswordModalProps,
} from './SetPayPasswordModal.type';

export const useSetPayPasswordModal = (props: SetPayPasswordModalProps) => {
  const { onCallback } = props;

  const { mutate: setPasswordAsync, isMutating: confirmLoading } = useMutation(
    fundMemberAddPayPassword,
  );

  const [form] = Form.useForm<SetPayPasswordFormValues>();
  const modalRef = useRef<ModalRef>(null);

  const handleOk = useCallback(() => {
    form.submit();
  }, [form]);

  const handleShowModal = useCallback(() => {
    modalRef.current?.onOpen();
  }, []);

  const handleCancel = useCallback(() => {
    modalRef.current?.onClose();
  }, []);

  const handleFinish = useCallback(
    async (values: SetPayPasswordFormValues) => {
      const { payPwd, checkPwd } = values;
      const params = {
        payPassword: encryptPayPwd(payPwd),
        checkPayPassword: encryptPayPwd(checkPwd),
      };

      const res = await setPasswordAsync(params);
      if (res.success) {
        msgSuccess('密码设置成功');
        handleCancel();
        onCallback?.();
      }
    },
    [handleCancel, onCallback, setPasswordAsync],
  );

  return {
    form,
    modalRef,
    confirmLoading,
    handleOk,
    handleFinish,
    handleShowModal,
    handleCancel,
  };
};
