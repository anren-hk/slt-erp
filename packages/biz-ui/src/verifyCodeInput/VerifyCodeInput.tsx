import { Button, Form, Input } from '@slt//base-ui';
import { DEFAULT_CODE_LENGTH } from './constants';
import type { VerifyCodeInputProps } from './VerifyCodeInput.type';
import { useVerifyCodeInput } from './useVerifyCodeInput';

export const VerifyCodeInput = (props: VerifyCodeInputProps) => {
  const {
    codeLength = DEFAULT_CODE_LENGTH,
    disabled,
    second,
    inputProps,
    formItemProps,
    clickSendBtn,
    overdueCountDown,
    handleGetVerifyCode,
  } = useVerifyCodeInput(props);

  return (
    <Form.Item
      {...formItemProps}
      rules={[
        { required: true, message: '' },
        {
          validator: (_, value: string) => {
            if (!clickSendBtn) {
              return Promise.reject(new Error('请先获取验证码'));
            }
            if (overdueCountDown === 0) {
              return Promise.reject(new Error('验证码失效，请重新获取'));
            }
            if (!value || value.length !== codeLength) {
              return Promise.reject(new Error(`请输入${codeLength}位验证码`));
            }
            return Promise.resolve();
          },
        },
      ]}
    >
      <Input
        placeholder={`请输入${codeLength}位验证码`}
        style={{ flex: 1 }}
        suffix={
          <Button
            type="link"
            size="small"
            onClick={handleGetVerifyCode}
            disabled={disabled}
          >
            {disabled ? `${second}秒后重试` : '获取验证码'}
          </Button>
        }
        {...inputProps}
      />
    </Form.Item>
  );
};
