// 点击邀请注册后的modal组件框
import React from 'react';
import {
  ConfigForm,
  Form,
  Input,
  Modal,
  Radio,
  Typography,
} from '@slt/base-ui';
import { useInviteRegistration } from './useInviteRegistration';
import { mobileRegexp } from '@slt/base-utils';
import { VerifyCodeInput } from '@slt/biz-ui';
import { SmsCodeSceneType } from '@slt/utils';
import { formConfig } from './formConfig';
import { InviteModeType } from './type';

type InviteRegistrationProps = {
  authId: string;
  id: string;
  reloadTable: () => void;
};

const InviteRegistration = (props: InviteRegistrationProps) => {
  const { authId, id, reloadTable } = props;
  const {
    formRgister,
    isModalOpen,
    phoneNumberType,
    showModal,
    handleOk,
    handleCancel,
    handleRadioChange,
  } = useInviteRegistration({
    id,
    reloadTable,
  });

  return (
    <>
      <Typography.Link
        authId={{
          authId,
          authType: 'hidden',
        }}
        onClick={showModal}
      >
        邀请注册
      </Typography.Link>
      <Modal
        title="邀请注册"
        open={isModalOpen}
        destroyOnClose
        onOk={handleOk}
        onCancel={handleCancel}
        type="edit"
      >
        <>
          <Form
            id="supplierInviteRegistration"
            form={formRgister}
            labelCol={{ span: 4 }}
            initialValues={{
              inviteMode: InviteModeType['为印刷厂注册书链通账号'],
            }}
            preserve={false}
          >
            <Form.Item label="注册手机号" name="inviteMode" required>
              <Radio.Group
                onChange={handleRadioChange}
                options={[
                  { label: '为印刷厂注册书链通账号', value: 1 },
                  { label: '选择书链通已有印刷厂合作', value: 2 },
                ]}
              />
            </Form.Item>
            {/* 根据 phoneNumberType 来渲染不同的表单项 */}
            {phoneNumberType === 1 ? (
              <>
                <Form.Item
                  label="注册手机号"
                  name="mobile"
                  rules={[
                    { required: true, message: '请输入手机号' },
                    {
                      pattern: mobileRegexp,
                      message: '不符合手机号码格式',
                    },
                  ]}
                >
                  <Input
                    placeholder="为印刷厂注册书链通的手机账号"
                    allowClear
                  />
                </Form.Item>

                <VerifyCodeInput
                  formItemProps={{ label: '验证码', name: 'smsCode' }}
                  sceneCode={SmsCodeSceneType['印刷厂注册']}
                />
              </>
            ) : (
              <ConfigForm
                gutter={28}
                proportion={1}
                isShowAll
                list={formConfig}
              />
            )}
          </Form>
        </>
      </Modal>
    </>
  );
};

export default InviteRegistration;
