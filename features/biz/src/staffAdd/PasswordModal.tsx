import { Form, Input, Modal, Typography } from '@slt/base-ui';
import { loginPwdRules } from '@slt/utils';

type Props = {
  hasPassword: boolean;
  onPasswordOk: (password: string) => void;
};

type FormValues = {
  password: string;
  confirmPassword: string;
};

export const PasswordModal = (props: Props) => {
  const { onPasswordOk, hasPassword } = props;
  const [form] = Form.useForm<FormValues>();

  const password = Form.useWatch('password', form);

  const handleOk = (cb: () => void) => {
    form.submit();
    form.validateFields().then((values) => {
      onPasswordOk(values.password);
      cb();
    });
  };

  return (
    <Modal
      type="edit"
      title="设置密码"
      trigger={
        <Typography.Link>
          {`${hasPassword ? '重置' : '设置'}密码`}
        </Typography.Link>
      }
      onOk={handleOk}
    >
      <Form enableUnsavedWarning={false} form={form} labelCol={{ span: 4 }}>
        <Form.Item label="新密码" name="password" rules={loginPwdRules}>
          <Input.Password type="password" placeholder="请输入密码" />
        </Form.Item>
        <Form.Item
          label="确认密码"
          name="confirmPassword"
          required
          rules={[
            {
              validator: (_, value) => {
                if (!value || password !== value) {
                  return Promise.reject('两次输入的密码不一致');
                }
                return Promise.resolve();
              },
            },
          ]}
        >
          <Input.Password type="confirmPassword" placeholder="请再次输入密码" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
