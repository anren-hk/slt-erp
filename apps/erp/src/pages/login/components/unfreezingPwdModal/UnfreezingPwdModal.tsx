import React, { forwardRef, useImperativeHandle } from 'react';
import { Form, Input, Modal } from '@slt/base-ui';
import { useUnfreezingPwdModal } from './useUnfreezingPwdModal';
import { mobileRegexp } from '@slt/base-utils';
import { VerifyCodeInput } from '@slt/biz-ui';
import type {
  UnfreezingPwdModalProps,
  UnfreezingPwdModalRef,
} from './UnfreezingPwdModal.types';
import { SmsCodeSceneType } from '@slt/utils';

export const UnfreezingPwdModal = forwardRef<
  UnfreezingPwdModalRef,
  UnfreezingPwdModalProps
>((props, ref) => {
  const { form, open, loading, setOpen, handleFinish, handleCancel } =
    useUnfreezingPwdModal(props);

  useImperativeHandle(ref, () => ({
    setOpen,
  }));

  return (
    <Modal
      type="edit"
      title="手机号验证"
      maskArea="body"
      size="xs"
      open={open}
      confirmLoading={loading}
      onOk={() => form.submit()}
      onCancel={handleCancel}
    >
      <Form enableUnsavedWarning={false} form={form} onFinish={handleFinish}>
        <Form.Item
          name="mobile"
          rules={[
            {
              required: true,
              message: '请输入手机号',
            },
            {
              pattern: mobileRegexp,
              message: '不符合手机号码格式',
            },
          ]}
        >
          <Input placeholder="请输入手机号" />
        </Form.Item>
        <VerifyCodeInput
          formItemProps={{ name: 'smsCode' }}
          sceneCode={SmsCodeSceneType['解冻密码']}
        />
      </Form>
    </Modal>
  );
});
