import { forwardRef, useCallback, useImperativeHandle, useState } from 'react';
import { Form, Modal, Typography } from '@slt/base-ui';
import { VerifyCodeInput } from '@slt/biz-ui';
import { SmsCodeSceneType } from '@slt/utils';

type Props = {
  title?: string;
  okText?: string;
  /**手机号 */
  mobile: string;
  callback?: (code: string) => void;
};

export type ExportCheckRef = {
  showExportCheckModal: () => void;
};

export const ExportCheck = forwardRef<ExportCheckRef, Props>((props, ref) => {
  const {
    mobile,
    callback,
    title = '导出订单（包含收件人信息）',
    okText = '确定导出',
  } = props;
  const [visible, setVisible] = useState(false);
  const [form] = Form.useForm<{ code: string; mobile: string }>();

  const showModal = useCallback(() => {
    setVisible(true);
  }, []);

  const onCancel = useCallback(() => {
    setVisible(false);
  }, []);

  const onOk = useCallback(() => {
    const { code } = form.getFieldsValue();
    callback?.(code);
    form.resetFields();
    onCancel();
  }, [callback, form, onCancel]);

  useImperativeHandle(ref, () => ({
    showExportCheckModal: showModal,
  }));

  return (
    <Modal
      type="edit"
      title={title}
      okText={okText}
      open={visible}
      destroyOnClose
      onOk={onOk}
      onCancel={onCancel}
    >
      <Typography.Text className="font-[500]">
        为了保护消费者个人信息和隐私数据安全，本次操作需要管理员手机验证码验证。
      </Typography.Text>
      <Form form={form} enableUnsavedWarning={false}>
        <Form.Item label="手机号" style={{ marginBottom: 12 }}>
          {mobile?.slice(0, 3) + '****' + mobile?.slice(7)}
          <Typography.Text className="ml-xs text-text-secondary">
            此手机号为管理员手机号，请联系管理员获取验证码
          </Typography.Text>
        </Form.Item>
        <Form.Item name="mobile" initialValue={mobile} hidden>
          <input type="hidden" />
        </Form.Item>
        <VerifyCodeInput
          formItemProps={{
            name: 'code',
            label: '验证码',
            wrapperCol: { span: 12 },
          }}
          sceneCode={SmsCodeSceneType['数据导出']}
        />
      </Form>
    </Modal>
  );
});
