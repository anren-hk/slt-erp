import type {
  ValidatePasswordModalProps,
  ValidatePasswordModalRef,
} from './ValidatePasswordModal.types';
import { Button, Condition, Flex, Form, Modal, Typography } from '@slt/base-ui';
import { PayPasswordInput } from '@slt/biz-ui';
import { forwardRef, useImperativeHandle } from 'react';
import { symbols } from '@slt/base-utils';
import { useValidatePasswordModal } from './useValidatePasswordModal';
import { PWD_PATTERN } from '../../data';

export const ValidatePasswordModal = forwardRef<
  ValidatePasswordModalRef,
  ValidatePasswordModalProps
>((props, ref) => {
  const {
    title = '支付验证',
    validateLoading,
    form,
    modalRef,
    payAmount,
    handleFinish,
    handleShowModal,
    handleCancel,
    onForgetPassword,
  } = useValidatePasswordModal(props);

  useImperativeHandle(ref, () => ({
    showModal: handleShowModal,
    onCancel: handleCancel,
  }));

  return (
    <Modal
      title={title}
      type="edit"
      ref={modalRef}
      footer={false}
      onCancel={handleCancel}
    >
      <Form
        form={form}
        autoComplete="off"
        autoFocusField
        enableUnsavedWarning={false}
        className="flex justify-center"
        onFinish={handleFinish}
      >
        <Flex vertical align="center" className="w-[340px]">
          <Condition visible={!!payAmount}>
            <Typography.Text className="text-[38px] font-[500] leading-[56px] text-volcano-6">
              {symbols.yuan}
              {payAmount}
            </Typography.Text>
          </Condition>

          <Typography.Text type="secondary" className="mb-sm mt-xl">
            请输入6位数字支付密码
          </Typography.Text>

          <input className="!hidden" type="text" name="payPassword" />
          <input className="!hidden" type="password" name="payPassword2" />
          <Form.Item
            name="payPassword"
            style={{ marginBottom: 0 }}
            rules={[
              {
                required: true,
                pattern: PWD_PATTERN,
                message: '请输入支付密码',
              },
            ]}
          >
            <PayPasswordInput showEye={false} />
          </Form.Item>
          <Flex justify="flex-end" className="mt-xs w-full">
            <Typography.Link onClick={onForgetPassword}>
              忘记支付密码？
            </Typography.Link>
          </Flex>
          <Flex className="mb-lg mt-xl w-full">
            <Button
              type="primary"
              size="large"
              className="w-full rounded"
              loading={validateLoading}
              onClick={() => form.submit()}
            >
              确认
            </Button>
          </Flex>
        </Flex>
      </Form>
    </Modal>
  );
});
