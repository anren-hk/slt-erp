import React from 'react';
import {
  Button,
  Checkbox,
  Flex,
  Form,
  Input,
  Radio,
  Image,
} from '@slt/base-ui';
import { mobileRegexp } from '@slt/base-utils';
import { VerifyCodeInput, RegisterLoginLayout } from '@slt/biz-ui';
import {
  SmsCodeSceneType,
  UserType,
  agreementUrl,
  loginPwdRules,
  operateSuccessImgUrl,
  contactUserQrCodeUrl,
} from '@slt/utils';
import { useRegister } from './useRegister';
import { tenantTypeOptions } from './constants';

import { useStyles } from './Register.style';
import BrowserCompatibility from '../browserCompatibility/browserCompatibility';

export default function Register() {
  const {
    form,
    registerStatus,
    loading,
    handleToLogin,
    handleFinish,
    handleToHomePage,
  } = useRegister();
  const { styles } = useStyles();

  const password = Form.useWatch('pwd', form);

  return (
    <>
      <RegisterLoginLayout type="register">
        {registerStatus === 'register' ? (
          <Flex
            vertical
            align="center"
            justify="center"
            className="h-full w-full"
          >
            <div className="mb-[28px] text-[24px] leading-[32px] text-text">
              注册信息
            </div>
            <Form
              enableUnsavedWarning={false}
              autoFocusField={false}
              size="large"
              layout="vertical"
              className={styles.register_form}
              form={form}
              onFinish={handleFinish}
            >
              <div>
                <Form.Item
                  name="tenantName"
                  label="公司名"
                  rules={[
                    { required: true, message: '请输入公司名' },
                    {
                      pattern: /^([^ ]+)$/,
                      message: '公司名不能包含空格',
                    },
                    {
                      max: 50,
                      type: 'string',
                      message: '字数限制50字内',
                    },
                  ]}
                >
                  <Input placeholder="请输入公司名" />
                </Form.Item>
                <Form.Item
                  name="loginName"
                  label="账号名"
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: '请输入账号名',
                    },
                    {
                      max: 20,
                      type: 'string',
                      message: '字数限制20字内',
                    },
                  ]}
                >
                  <Input placeholder="请输入账号名，该账号名可用于登录" />
                </Form.Item>
                <Form.Item name="pwd" label="密码" rules={loginPwdRules}>
                  <Input.Password placeholder="8-18位，大写/小写/数字/字符任3种" />
                </Form.Item>
                <Form.Item
                  name="confirmPassword"
                  label="确认密码"
                  rules={[
                    { required: true, message: '' },
                    {
                      validator: (_, value) => {
                        if (!value) {
                          return Promise.reject('请输入确认密码');
                        } else if (password !== value) {
                          return Promise.reject('与密码不同，请检查');
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <Input.Password placeholder="确认密码" />
                </Form.Item>
                <Form.Item
                  name="contacts"
                  label="联系人"
                  rules={[
                    {
                      max: 20,
                      type: 'string',
                      message: '字数限制20字内',
                    },
                  ]}
                >
                  <Input placeholder="请输入联系人" />
                </Form.Item>
                <Form.Item
                  name="mobile"
                  label="手机号"
                  rules={[
                    { required: true, message: '请输入手机号' },
                    {
                      pattern: mobileRegexp,
                      message: '不符合手机号码格式',
                    },
                  ]}
                >
                  <Input placeholder="请输入手机号，该手机号可用于登录" />
                </Form.Item>
                <VerifyCodeInput
                  formItemProps={{ name: 'smsCode', label: '验证码' }}
                  sceneCode={SmsCodeSceneType['注册']}
                />
                <Form.Item
                  name="tenantType"
                  label="所属身份"
                  layout="horizontal"
                  initialValue={UserType['供应商']}
                >
                  <Radio.Group options={tenantTypeOptions} />
                </Form.Item>
              </div>
              <div>
                <Form.Item
                  name="agreement"
                  valuePropName="checked"
                  style={{ marginBottom: 8 }}
                  className={styles.small_height_form_item}
                  rules={[
                    {
                      validator: (_, value) => {
                        if (!value) {
                          return Promise.reject('请勾选');
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <Checkbox>
                    <span className="text-sm">
                      阅读并同意
                      <a
                        href={agreementUrl.sltUserServiceAgreement}
                        rel="noreferrer"
                        target="_blank"
                      >
                        《用户服务协议》
                      </a>
                      和
                      <a
                        href={agreementUrl.sltPrivacyPolicy}
                        rel="noreferrer"
                        target="_blank"
                      >
                        《隐私政策》
                      </a>
                    </span>
                  </Checkbox>
                </Form.Item>
                <Button
                  type="primary"
                  size="large"
                  style={{ width: 360 }}
                  loading={loading}
                  onClick={() => form.submit()}
                >
                  注册
                </Button>
              </div>
            </Form>
            <a className="mt-lg text-base" onClick={handleToLogin}>
              使用已有账号登录
            </a>
          </Flex>
        ) : (
          <Flex vertical align="center" className="w-full flex-1">
            <Flex vertical align="center" className="flex-1 pt-[100px]">
              <Flex
                vertical
                align="center"
                justify="center"
                gap={64}
                className="flex-1"
              >
                <div className="text-[20px] leading-[28px] text-text">
                  欢迎使用书链通
                </div>
                <Image src={operateSuccessImgUrl} preview={false} height={86} />
                <Button
                  type="primary"
                  size="large"
                  className="w-[360px]"
                  onClick={handleToHomePage}
                >
                  进入书链通
                </Button>
              </Flex>
            </Flex>
            <Flex
              align="center"
              justify="center"
              gap={12}
              className="h-[180px] w-full bg-primary-bg"
            >
              <Image src={contactUserQrCodeUrl} height={120} width={120} />
              <div className="leading-[20px]">
                <div>添加微信技术支持</div>
                <div>您的问题将第一时间解决</div>
                <div className="mt-[6px]">电话：13594137735</div>
              </div>
            </Flex>
          </Flex>
        )}
      </RegisterLoginLayout>
      <BrowserCompatibility />
    </>
  );
}
