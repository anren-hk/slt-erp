import { Button, Checkbox, Flex, Form, Input } from '@slt/base-ui';
import { RegisterLoginLayout } from '@slt/biz-ui';
import { useLogin } from './useLogin';
import { loginPwdRules } from '@slt/utils';
import { mobileRegexp } from '@slt/base-utils';
import { useStyles } from './Login.styles';

export default function Login() {
  const {
    form,
    loading,
    rememberMe,
    handleForgetPwd,
    handleCheckRememberMe,
    handleFinish,
  } = useLogin();

  const { styles } = useStyles();

  return (
    <RegisterLoginLayout type="backendLogin">
      <Flex
        vertical
        justify="center"
        align="center"
        className="h-full w-full pb-[104px] pt-[80px]"
      >
        <Flex
          vertical
          align="center"
          gap="small"
          className="text-[20px] leading-[28px] text-text"
        >
          欢迎登录书链通运营管理后台
        </Flex>
        <Flex vertical justify="center" className={styles.form_wrap}>
          <Form
            enableUnsavedWarning={false}
            autoFocusField={false}
            form={form}
            onFinish={handleFinish}
            enterSubmit
          >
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
              style={{ marginBottom: 20 }}
            >
              <Input placeholder="请输入手机号" className="h-[40px]" />
            </Form.Item>
            <Form.Item
              name="pwd"
              rules={loginPwdRules}
              style={{ marginBottom: 20 }}
            >
              <Input.Password
                placeholder="请输入密码"
                type="new-password"
                className="h-[40px]"
                visibilityToggle={false}
              />
            </Form.Item>
            <Button
              size="large"
              className="w-full bg-[#2C2C2C] text-white"
              loading={loading}
              onClick={() => form.submit()}
            >
              登录
            </Button>
            <Flex justify="space-between" className={styles.form_wrap_pwd}>
              <Checkbox
                className="text-base"
                checked={rememberMe}
                onChange={handleCheckRememberMe}
              >
                记住密码
              </Checkbox>
              <span
                className="cursor-pointer text-[#2C2C2C]"
                onClick={handleForgetPwd}
              >
                忘记密码
              </span>
            </Flex>
          </Form>
        </Flex>
      </Flex>
    </RegisterLoginLayout>
  );
}
