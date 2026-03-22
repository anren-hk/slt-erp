import {
  Alert,
  ApiSelect,
  Flex,
  Form,
  Modal,
  msgSuccess,
  Typography,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  customerManageUserApplyFreeLogin,
  customerManageUserLoginLikeName,
} from '@slt/services';
import { Fragment, useCallback, useState } from 'react';

const PasswordFreeLoginModal = (props: {
  children: (
    showModal: (contactId: string | number) => void,
  ) => React.ReactNode;
  reload: () => void;
}) => {
  const { children, reload } = props;
  const [modalOpen, setModalOpen] = useState(false);
  const [id, setId] = useState<string | number>('');
  const { mutate: customerManageUserApplyFreeLoginMutate } = useMutation(
    customerManageUserApplyFreeLogin,
  );
  const [form] = Form.useForm();

  const showModal = useCallback(
    (id: string | number = '') => {
      setModalOpen(true);
      setId(id);
    },
    [setModalOpen, setId],
  );

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setId('');
    form.resetFields();
  }, [form]);

  const handleFinish = useCallback(
    async (values: { erpUserId: { value: string } }) => {
      const { code } = await customerManageUserApplyFreeLoginMutate({
        erpTenantId: id,
        erpUserId: values.erpUserId.value,
      });

      if (code === 200) {
        msgSuccess('发送申请成功');
        reload?.();
        closeModal();
      }
    },
    [closeModal, customerManageUserApplyFreeLoginMutate, id, reload],
  );

  return (
    <Fragment>
      {children(showModal)}
      <Modal
        type="edit"
        title="申请免密登录"
        open={modalOpen}
        size="l"
        destroyOnClose
        okText="发送授权申请"
        onOk={() => form.submit()}
        onCancel={closeModal}
      >
        <Alert
          type="info"
          className="mb-[10px] px-base py-xs"
          description={
            <>
              <Flex gap={4}>
                <Typography.Text>
                  免密登录客户系统，需要先获得客户授权
                </Typography.Text>
              </Flex>
              <Flex gap={4}>
                <Typography.Text>注：</Typography.Text>
              </Flex>
              <Flex gap={4}>
                <Typography.Text>
                  1、客户授权后，仅申请人本人可以登录客户系统，且仅当次有效
                </Typography.Text>
              </Flex>
              <Flex gap={4}>
                <Typography.Text>
                  2、当次有效时效为1个小时，超过时间将强制退出客户系统;若未到时间自动退出客户系统也不能再免密登录
                </Typography.Text>
              </Flex>
            </>
          }
        />
        <Form
          enableUnsavedWarning={false}
          autoComplete="off"
          form={form}
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 18 }}
          onFinish={handleFinish}
        >
          <Form.Item
            label=""
            name="erpUserId"
            rules={[{ required: true, message: '请选择授权申请对象' }]}
          >
            <ApiSelect
              allowClear
              labelInValue
              placeholder="请选择授权申请对象"
              params={{ tenantId: id }}
              request={customerManageUserLoginLikeName}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Fragment>
  );
};

export default PasswordFreeLoginModal;
