import { Button, Flex, Form, Input } from '@slt/base-ui';
import { usePasswordLoginInfo } from './usePasswordLoginInfo';
import type { PasswordLoginInfoProps } from './PasswordLoginInfo.types';
import { loginPwdRules } from '@slt/utils';

const inputStyle = { width: 260 };

export const PasswordLoginInfo = (props: PasswordLoginInfoProps) => {
  const {
    editStatus,
    form,
    newPwd,
    loading,
    isBackend,
    handleUpdateName,
    handleUpdatePwd,
  } = usePasswordLoginInfo(props);

  return (
    <div className="h-[204px]">
      <Form
        colon
        form={form}
        enableUnsavedWarning={false}
        autoFocusField={false}
        requiredMark={false}
        labelCol={{ span: 4 }}
        wrapperCol={{ span: 16 }}
      >
        {isBackend ? (
          <Form.Item label="手机号" name="mobile" className="mb-xs">
            <Input disabled variant="borderless" style={inputStyle} />
          </Form.Item>
        ) : (
          <Form.Item label="账户名" className="mb-xs">
            <Flex align="center" gap="small">
              <Form.Item
                noStyle
                name="name"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: '请输入账户名',
                  },
                  {
                    max: 20,
                    type: 'string',
                    message: '字数限制20字内',
                  },
                ]}
              >
                <Input
                  variant={editStatus.name ? 'outlined' : 'borderless'}
                  disabled={!editStatus.name}
                  style={inputStyle}
                />
              </Form.Item>
              <Button
                color={editStatus.name ? 'primary' : 'danger'}
                variant="link"
                size="small"
                loading={loading.name}
                onClick={handleUpdateName}
              >
                {editStatus.name ? '保存' : '修改'}
              </Button>
            </Flex>
          </Form.Item>
        )}

        <Form.Item label="密码" className="mb-xs">
          <Flex align="center" gap="small">
            <Form.Item noStyle>
              <Input.Password
                disabled
                value="******"
                visibilityToggle={false}
                variant="borderless"
                style={inputStyle}
              />
            </Form.Item>
            {editStatus.pwd ? null : (
              <Button
                color="danger"
                variant="link"
                size="small"
                onClick={handleUpdatePwd}
              >
                修改
              </Button>
            )}
          </Flex>
        </Form.Item>

        {editStatus.pwd ? (
          <>
            <Form.Item
              label="新密码"
              name="newPwd"
              className="mb-xs"
              rules={loginPwdRules}
            >
              <Input.Password placeholder="请输入新密码" style={inputStyle} />
            </Form.Item>
            <Form.Item label="确认密码" className="mb-xs">
              <Flex align="center" gap="small">
                <Form.Item
                  noStyle
                  name="confirmPwd"
                  rules={[
                    {
                      validator: (_, value) => {
                        if (!value) {
                          return Promise.reject('请输入确认密码');
                        } else if (newPwd !== value) {
                          return Promise.reject('与新密码不同，请检查');
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <Input.Password placeholder="确认密码" style={inputStyle} />
                </Form.Item>
                <Button
                  color="primary"
                  variant="link"
                  size="small"
                  loading={loading.pwd}
                  onClick={handleUpdatePwd}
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
