import { Alert, Flex, Form, Modal, MoneyCollectFilled } from '@slt/base-ui';
import { forwardRef, useImperativeHandle } from 'react';
import type { SetPayPasswordModalProps } from './SetPayPasswordModal.type';
import type { FinanceModalCommonRef } from '../../types';
import { useSetPayPasswordModal } from './useSetPayPasswordModal';
import { PayPasswordFormContent } from '../payPasswordFormContent/PayPasswordFormContent';

/** 设置支付密码 */
export const SetPayPasswordModal = forwardRef<
  FinanceModalCommonRef,
  SetPayPasswordModalProps
>((props, ref) => {
  const {
    form,
    modalRef,
    confirmLoading,
    handleOk,
    handleCancel,
    handleShowModal,
    handleFinish,
  } = useSetPayPasswordModal(props);

  useImperativeHandle(ref, () => ({
    onShow: handleShowModal,
    onCancel: handleCancel,
  }));

  return (
    <Modal
      title="设置支付密码"
      type="edit"
      ref={modalRef}
      confirmLoading={confirmLoading}
      onOk={handleOk}
      onCancel={handleCancel}
    >
      <Alert
        type="success"
        message={
          <Flex align="center">
            <MoneyCollectFilled className="mr-xs text-lg text-success" />
            为快捷使用与帐户安全请设置6位数支付密码
          </Flex>
        }
      />
      <Form
        form={form}
        enableUnsavedWarning={false}
        labelCol={{ span: 5 }}
        autoComplete="off"
        className="mt-lg"
        onFinish={handleFinish}
      >
        <input className="!hidden" type="text" name="1763086789535" />
        <input className="!hidden" type="password" name="1763086795943" />
        <PayPasswordFormContent pwdName="payPwd" checkPwdName="checkPwd" />
      </Form>
    </Modal>
  );
});
