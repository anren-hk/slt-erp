import type { ModifyPayPasswordModalProps } from './ModifyPayPasswordModal.types';
import { useModifyPayPasswordModal } from './useModifyPayPasswordModal';
import { Form, Modal, Typography } from '@slt/base-ui';
import { PayPasswordInput, VerifyCodeInput } from '@slt/biz-ui';
import { SmsCodeSceneType } from '@slt/utils';
import { PayPasswordFormContent } from '../payPasswordFormContent/PayPasswordFormContent';
import { PWD_PATTERN } from '../../data';

/** 修改支付密码 */
export const ModifyPayPasswordModal = (props: ModifyPayPasswordModalProps) => {
  const {
    mobile,
    mobileText,
    identityVerifyForm,
    modifyPasswordForm,
    identityVerifyLoading,
    modifyPasswordLoading,
    identityVerifyModalRef,
    modifyPasswordModalRef,
    handleShowIdentityVerifyModal,
    handleIdentityVerifyFormFinish,
    handleModifyPasswordFormFinish,
  } = useModifyPayPasswordModal(props);

  return (
    <>
      <Modal
        type="edit"
        title="身份验证"
        okText="验证"
        ref={identityVerifyModalRef}
        confirmLoading={identityVerifyLoading}
        trigger={<Typography.Link>修改支付密码</Typography.Link>}
        onBeforeTrigger={handleShowIdentityVerifyModal}
        onOk={() => identityVerifyForm.submit()}
      >
        <div className="mb-base">
          为了您的账户安全，请输入{` ${mobileText} `}
          收到的短信验证码。验证成功后进行下一步操作
        </div>
        <Form
          enableUnsavedWarning={false}
          autoComplete="off"
          form={identityVerifyForm}
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 18 }}
          onFinish={handleIdentityVerifyFormFinish}
        >
          <input className="!hidden" type="text" name="verifyCode" />
          <input className="!hidden" type="password" name="oldPayPwd" />

          <VerifyCodeInput
            mobileValue={mobile}
            formItemProps={{ name: 'validCode', label: '验证码' }}
            sceneCode={SmsCodeSceneType['修改支付密码']}
          />
          <Form.Item
            label="旧支付密码"
            name="oldPwd"
            rules={[
              {
                required: true,
                pattern: PWD_PATTERN,
                message: '请输入6位数字密码',
              },
            ]}
          >
            <PayPasswordInput size={36} />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        type="edit"
        title="修改支付密码"
        confirmLoading={modifyPasswordLoading}
        ref={modifyPasswordModalRef}
        onOk={() => modifyPasswordForm.submit()}
      >
        <Form
          enableUnsavedWarning={false}
          autoComplete="off"
          autoFocusField
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 18 }}
          className="!item-center !mt-base !flex !flex-col"
          form={modifyPasswordForm}
          onFinish={handleModifyPasswordFormFinish}
        >
          <input className="!hidden" type="text" name="payPwd" />
          <input className="!hidden" type="password" name="confirmPwd" />
          <PayPasswordFormContent pwdName="newPwd" checkPwdName="checkPwd" />
        </Form>
      </Modal>
    </>
  );
};
