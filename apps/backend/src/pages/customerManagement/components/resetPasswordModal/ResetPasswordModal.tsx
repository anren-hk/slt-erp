import React from 'react';
import { Form, Input, Modal, Typography } from '@slt/base-ui';
import { VerifyCodeInput } from '@slt/biz-ui';
import { SmsCodeSceneType, loginPwdRules } from '@slt/utils';
import type { ResetPasswordModalProps } from './ResetPasswordModal.types';
import { useResetPasswordModal } from './useResetPasswordModal';

export const ResetPasswordModal = (props: ResetPasswordModalProps) => {
  const { form, loading, handleFinish, handleInit } =
    useResetPasswordModal(props);
  const newPwd = Form.useWatch('newPwd', form);

  return (
    <Modal
      type="view"
      title="重置密码"
      confirmLoading={loading}
      trigger={<Typography.Link onClick={handleInit}>重置密码</Typography.Link>}
      onOk={handleFinish}
    >
      <Form
        enableUnsavedWarning={false}
        requiredMark={false}
        form={form}
        labelCol={{ span: 4 }}
        wrapperCol={{ span: 18 }}
      >
        <Form.Item label="手机号" name="mobile">
          <Input disabled variant="borderless" />
        </Form.Item>
        <VerifyCodeInput
          formItemProps={{ label: '验证码', name: 'smsCode' }}
          sceneCode={SmsCodeSceneType['后台重置租户密码']}
        />
        <Form.Item label="新密码" name="newPwd" rules={loginPwdRules}>
          <Input.Password placeholder="请输入新密码" />
        </Form.Item>
        <Form.Item
          label="确认密码"
          name="confirmPwd"
          rules={[
            {
              validator: (_, value) => {
                if (!value) {
                  return Promise.reject('请输入确认密码');
                } else if (newPwd !== value) {
                  return Promise.reject('与新密码不同，请检查');
                }
                return Promise.resolve();
              },
            },
          ]}
        >
          <Input.Password placeholder="请输入确认密码" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
