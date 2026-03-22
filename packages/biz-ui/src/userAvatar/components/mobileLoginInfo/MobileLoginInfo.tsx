import React from 'react';
import { mobileRegexp } from '@slt/base-utils';
import { Button, Flex, Form, Input } from '@slt/base-ui';
import type { MobileLoginInfoProps } from './MobileLoginInfo.types';
import { useMobileLoginInfo } from './useMobileLoginInfo';
import { VerifyCodeInput } from '../../../verifyCodeInput/VerifyCodeInput';
import { SmsCodeSceneType } from '@slt/utils';

const inputStyle = { width: 260 };

export const MobileLoginInfo = (props: MobileLoginInfoProps) => {
  const {
    isEdit,
    loading,
    form,
    showUpdateBtn,
    originalMobile,
    handleUpdateMobile,
  } = useMobileLoginInfo(props);

  return (
    <div className="h-[204px]">
      <Form
        colon
        form={form}
        enableUnsavedWarning={false}
        autoFocusField={false}
        requiredMark={false}
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 16 }}
      >
        <Form.Item label="手机号" className="mb-xs">
          <Flex align="center" gap="small">
            <Form.Item noStyle name="originalMobile">
              <Input variant="borderless" disabled style={inputStyle} />
            </Form.Item>
            {showUpdateBtn ? (
              <Button
                color="danger"
                variant="link"
                size="small"
                onClick={handleUpdateMobile}
              >
                修改
              </Button>
            ) : null}
          </Flex>
        </Form.Item>
        {isEdit ? (
          <>
            <Form.Item label="当前手机号验证码" className="mb-xs">
              <Flex align="center" gap="small">
                <VerifyCodeInput
                  sceneCode={SmsCodeSceneType['修改手机号']}
                  inputProps={{ style: inputStyle }}
                  mobileKey="originalMobile"
                  formItemProps={{
                    name: 'oldSmsCode',
                    noStyle: true,
                  }}
                />
              </Flex>
            </Form.Item>
            <Form.Item
              name="newMobile"
              label="新手机号"
              className="mb-xs"
              rules={[
                {
                  validator: (_, value) => {
                    if (!value) {
                      return Promise.reject('请输入新手机号');
                    } else if (!mobileRegexp.test(value)) {
                      return Promise.reject('不符合手机号码格式');
                    } else if (value === originalMobile) {
                      return Promise.reject('新手机号不能与旧手机号相同');
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Input style={inputStyle} placeholder="请输入新手机号" />
            </Form.Item>
            <Form.Item label="验证码" className="mb-xs">
              <Flex align="center" gap="small">
                <VerifyCodeInput
                  sceneCode={SmsCodeSceneType['修改手机号']}
                  inputProps={{ style: inputStyle }}
                  mobileKey="newMobile"
                  formItemProps={{
                    name: 'smsCode',
                    noStyle: true,
                  }}
                />
                <Button
                  color="primary"
                  variant="link"
                  size="small"
                  loading={loading}
                  onClick={handleUpdateMobile}
                >
                  保存
                </Button>
              </Flex>
            </Form.Item>
          </>
        ) : null}
      </Form>
    </div>
  );
};
