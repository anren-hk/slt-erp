import React, { useMemo } from 'react';
import { useFindPwdForm } from './useFindPwdForm';
import type { FindPwdFormProps } from './FindPwdForm.types';
import { Button, Flex, Form, Image, Input, LeftOutlined } from '@slt/base-ui';
import { mobileRegexp } from '@slt/base-utils';
import { VerifyCodeInput } from '@slt/biz-ui';
import {
  SmsCodeSceneType,
  loginPwdRules,
  operateSuccessImgUrl,
} from '@slt/utils';

import { useStyles } from './FindPwdForm.style';

export const FindPwdForm = (props: FindPwdFormProps) => {
  const { loading, form, step, handleSubmit, handleBackToLogin } =
    useFindPwdForm(props);
  const { styles } = useStyles();

  const newPwd = Form.useWatch('newPassword', form);
  const isMobileVerify = useMemo(() => step === 'mobileVerify', [step]);

  return (
    <Flex
      vertical
      align="center"
      className="h-full w-full pb-[104px] pt-[80px]"
    >
      <div className="text-[20px]">欢迎登录书链通</div>
      {step === 'finish' ? (
        <Flex
          vertical
          justify="center"
          align="center"
          className="flex-1"
          gap={42}
        >
          <Image src={operateSuccessImgUrl} preview={false} height={86} />
          <span className="text-lg">找回密码成功</span>
        </Flex>
      ) : (
        <Form
          size="large"
          className={styles.find_pwd_form}
          form={form}
          autoFocusField={false}
          enableUnsavedWarning={false}
          requiredMark={false}
        >
          <div className="mb-lg text-base text-text">找回密码</div>
          {isMobileVerify ? (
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
                formItemProps={{ name: 'code' }}
                sceneCode={SmsCodeSceneType['忘记密码']}
              />
            </>
          ) : (
            <>
              <Form.Item name="newPassword" rules={loginPwdRules}>
                <Input.Password placeholder="8~18位，大写/小写/数字/字符任3种" />
              </Form.Item>
              <Form.Item
                name="confirmNewPassword"
                rules={[
                  {
                    validator: (_, value) => {
                      if (!value || newPwd !== value) {
                        return Promise.reject('两次密码输入不一致');
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <Input.Password placeholder="确认密码" />
              </Form.Item>
            </>
          )}
          <Button
            type="primary"
            className="w-full"
            loading={loading}
            onClick={handleSubmit}
          >
            {isMobileVerify ? '提交' : '保存'}
          </Button>
        </Form>
      )}
      <a className="text-base" onClick={handleBackToLogin}>
        <LeftOutlined />
        &nbsp;返回账号密码登录
      </a>
    </Flex>
  );
};
