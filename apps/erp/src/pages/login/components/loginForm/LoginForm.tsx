import React from 'react';
import { Button, Checkbox, Flex, Form, Input, Tabs } from '@slt/base-ui';
import { useLoginForm } from './useLoginForm';
import type { LoginFormProps } from './LoginForm.types';
import { LoginType, loginTabItems } from '../../constants';
import { VerifyCodeInput } from '@slt/biz-ui';
import { mobileRegexp } from '@slt/base-utils';
import { SmsCodeSceneType, loginPwdRules } from '@slt/utils';
import { UnfreezingPwdModal } from '../unfreezingPwdModal/UnfreezingPwdModal';

import { useStyles } from './LoginForm.style';

export const LoginForm = (props: LoginFormProps) => {
  const {
    form,
    loginType,
    rememberMe,
    loading,
    unfreezingPwdModalRef,
    onFinish,
    handleSwitchTab,
    handleForgetPwd,
    handleToRegister,
    handleCheckAutoLogin,
  } = useLoginForm(props);
  const { styles } = useStyles();
  const loginName = Form.useWatch('loginName', form);

  return (
    <Flex vertical align="center" justify="center" className="h-full">
      <Tabs
        centered
        className={styles.login_form_tabs}
        activeKey={loginType + ''}
        items={loginTabItems}
        onChange={handleSwitchTab}
      />
      <Flex vertical className="w-[320px]">
        <Form
          size="large"
          autoFocusField={false}
          enableUnsavedWarning={false}
          form={form}
          className={styles.login_form}
          enterSubmit
          onFinish={onFinish}
        >
          {loginType === LoginType.AccountPwd ? (
            <>
              <Form.Item
                name="loginName"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: '请输入账号或手机号',
                  },
                  {
                    type: 'string',
                    max: 20,
                    message: '字数限制20字内',
                  },
                ]}
              >
                <Input placeholder="请输入账号或手机号" />
              </Form.Item>
              <Form.Item name="pwd" rules={loginPwdRules}>
                <Input.Password
                  placeholder="请输入密码"
                  type="new-password"
                  visibilityToggle={false}
                />
              </Form.Item>
            </>
          ) : (
            <>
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
                sceneCode={SmsCodeSceneType['登录']}
              />
            </>
          )}
          <Button
            type="primary"
            className="w-full"
            loading={loading}
            onClick={() => form.submit()}
          >
            登录
          </Button>
        </Form>
        <Flex
          justify="space-between"
          align="center"
          className="mt-[20px] w-[320px] text-base"
        >
          <div>
            <Checkbox
              className="!text-base"
              checked={rememberMe}
              onChange={handleCheckAutoLogin}
            >
              记住我
            </Checkbox>
            {loginType === LoginType.VerifyCode ? null : (
              <a onClick={handleForgetPwd}>忘记密码</a>
            )}
          </div>
          <a onClick={handleToRegister}>立即注册</a>
        </Flex>
      </Flex>

      <UnfreezingPwdModal ref={unfreezingPwdModalRef} loginName={loginName} />
    </Flex>
  );
};
