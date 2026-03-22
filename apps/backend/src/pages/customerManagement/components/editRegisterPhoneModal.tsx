import { Flex, Form, Input, Modal, msgSuccess } from '@slt/base-ui';
import { mobileRegexp } from '@slt/base-utils';
import { VerifyCodeInput } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { customerManageUpdateMobile } from '@slt/services';
import { SmsCodeSceneType } from '@slt/utils';
import { Fragment, useCallback, useState } from 'react';

const EditRegisterPhoneModal = (props: {
  children: (
    showModal: (contactId?: string | number, mobile?: string) => void,
  ) => React.ReactNode;
  reload: () => void;
}) => {
  const { children, reload } = props;
  const { mutate: customerManageUpdateMobileMutate } = useMutation(
    customerManageUpdateMobile,
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [id, setId] = useState<string | number>('');
  const [mobile, setMobile] = useState<string | number>('');
  const [form] = Form.useForm();

  const showModal = useCallback(
    (id: string | number = '', mobile: string | number = '') => {
      setModalOpen(true);
      setId(id);
      setMobile(mobile);
    },
    [setModalOpen, setId],
  );

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setId('');
    setMobile('');
    form.resetFields();
  }, [form]);

  const handleFinish = useCallback(
    async (values: { mobile: string; smsCode: string }) => {
      const { data } = await customerManageUpdateMobileMutate({
        ...values,
        tenantId: id,
      });
      if (data) {
        msgSuccess('修改成功');
        reload?.();
        closeModal();
      }
    },
    [closeModal, customerManageUpdateMobileMutate, id, reload],
  );

  return (
    <Fragment>
      {children(showModal)}
      <Modal
        type="edit"
        title="修改注册手机号"
        open={modalOpen}
        size="m"
        destroyOnClose
        onOk={() => form.submit()}
        onCancel={closeModal}
      >
        <Flex justify="center " vertical gap={5} className="mb-[15px]">
          <h2 className="text-center">当前企业注册手机号</h2>

          <h2 className="text-center">{mobile}</h2>
        </Flex>
        <Form
          enableUnsavedWarning={false}
          autoComplete="off"
          form={form}
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 18 }}
          onFinish={handleFinish}
        >
          <Form.Item
            name="mobile"
            label="新手机号"
            rules={[
              { required: true, message: '请输入手机号' },
              {
                pattern: mobileRegexp,
                message: '不符合手机号码格式',
              },
            ]}
          >
            <Input placeholder="请输入需要更换的新手机号" />
          </Form.Item>
          <VerifyCodeInput
            mobileKey="mobile"
            formItemProps={{ name: 'smsCode', label: '验证码' }}
            sceneCode={SmsCodeSceneType['修改手机号']}
          />
        </Form>
      </Modal>
    </Fragment>
  );
};

export default EditRegisterPhoneModal;
