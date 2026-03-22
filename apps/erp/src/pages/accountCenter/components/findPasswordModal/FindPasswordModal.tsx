import { forwardRef, useImperativeHandle } from 'react';
import type {
  FindPasswordModalProps,
  FindPasswordModalRef,
} from './FindPasswordModal.types';
import { useFindPasswordModal } from './useFindPasswordModal';
import { Form, Input, Modal, Typography } from '@slt/base-ui';
import { VerifyCodeInput } from '@slt/biz-ui';
import { SmsCodeSceneType } from '@slt/utils';
import { PayPasswordFormContent } from '../payPasswordFormContent/PayPasswordFormContent';

/** 找回支付密码 */
export const FindPasswordModal = forwardRef<
  FindPasswordModalRef,
  FindPasswordModalProps
>((props, ref) => {
  const {
    mobile,
    mobileText,
    realNameVerifyForm,
    realNameVerifyModalRef,
    realNameVerifyLoading,
    setPayPasswordForm,
    setPasswordModalRef,
    setPayPasswordLoading,
    handleBeforeRealNameModalShow,
    handleRealNameVerifyFormFinish,
    handleSetPasswordFormFinish,
  } = useFindPasswordModal(props);

  useImperativeHandle(ref, () => ({
    onShow: () => {
      if (handleBeforeRealNameModalShow()) {
        realNameVerifyModalRef.current?.onOpen();
      }
    },
  }));

  return (
    <>
      <Modal
        type="edit"
        title="身份验证"
        okText="验证"
        ref={realNameVerifyModalRef}
        confirmLoading={realNameVerifyLoading}
        trigger={<Typography.Link>忘记支付密码</Typography.Link>}
        onBeforeTrigger={handleBeforeRealNameModalShow}
        onOk={() => realNameVerifyForm.submit()}
      >
        <div className="mb-base">
          为了您的账户户安全，填写身份验证信息。验证成功后进行下一步
        </div>
        <Form
          enableUnsavedWarning={false}
          form={realNameVerifyForm}
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 19 }}
          onFinish={handleRealNameVerifyFormFinish}
        >
          <Form.Item
            label="实名名称"
            name="realName"
            required
            rules={[{ required: true }]}
          >
            <Input placeholder="请输入" />
          </Form.Item>
          <Form.Item
            label="证件号码"
            name="cardNo"
            required
            rules={[{ required: true }]}
          >
            <Input placeholder="请输入" />
          </Form.Item>
          <Form.Item label="绑定手机号" name="mobile">
            <Typography.Text>{mobileText}</Typography.Text>
          </Form.Item>
          <VerifyCodeInput
            mobileKey="mobile"
            mobileValue={mobile}
            formItemProps={{ name: 'validCode', label: '验证码' }}
            sceneCode={SmsCodeSceneType['找回支付密码']}
          />
        </Form>
      </Modal>
      <Modal
        type="edit"
        title="输入新的支付密码"
        ref={setPasswordModalRef}
        confirmLoading={setPayPasswordLoading}
        onOk={() => setPayPasswordForm.submit()}
      >
        <Form
          enableUnsavedWarning={false}
          className="!item-center !mt-base !flex !flex-col"
          form={setPayPasswordForm}
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 19 }}
          onFinish={handleSetPasswordFormFinish}
          autoComplete="off"
        >
          <input className="!hidden" type="text" name="payPwd" />
          <input className="!hidden" type="password" name="confirmPwd" />
          <PayPasswordFormContent pwdName="newPwd" checkPwdName="checkPwd" />
        </Form>
      </Modal>
    </>
  );
});
