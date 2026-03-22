import { Form } from '@slt/base-ui';
import { PayPasswordInput } from '@slt/biz-ui';
import { PWD_PATTERN } from '../../data';

type Props = {
  pwdName: string;
  checkPwdName: string;
};

/** 支付密码及确认密码的表单项 */
export const PayPasswordFormContent = (props: Props) => {
  const { pwdName, checkPwdName } = props;
  const form = Form.useFormInstance<Record<string, string>>();

  return (
    <>
      <Form.Item
        label="支付密码"
        name={pwdName}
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
      <Form.Item
        label="确认密码"
        name={checkPwdName}
        rules={[
          {
            validator: (_, value?: string) => {
              const { [pwdName]: password } = form.getFieldsValue();
              if (!value || !PWD_PATTERN.test(value)) {
                return Promise.reject(new Error('请输入6位数字密码'));
              }
              if (value !== password) {
                return Promise.reject(new Error('两次输入的密码不一致'));
              }
              return Promise.resolve();
            },
          },
        ]}
      >
        <PayPasswordInput size={36} />
      </Form.Item>
    </>
  );
};
