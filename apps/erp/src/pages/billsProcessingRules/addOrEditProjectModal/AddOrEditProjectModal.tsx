import {
  Button,
  EditOutlined,
  Form,
  Input,
  LinkButton,
  Modal,
  Tooltip,
} from '@slt/base-ui';
import {
  useAddOrEditProjectModal,
  type AddOrEditProjectModalProps,
} from './useAddOrEditProjectModal';
import { authIdsMap } from '@/constants/authIds';

export const AddOrEditProjectModal = (props: AddOrEditProjectModalProps) => {
  const {
    form,
    isAdd,
    modalRef,
    confirmLoading,
    hasEditAuth,
    handleInit,
    handleFinish,
  } = useAddOrEditProjectModal(props);

  return (
    <Modal
      ref={modalRef}
      type="edit"
      title="自定义账单项目"
      confirmLoading={confirmLoading}
      trigger={
        isAdd ? (
          <LinkButton
            sceneType="add"
            authId={{
              authId: authIdsMap.billsProcessingRules.edit,
              authType: 'disabled',
              tip: '无编辑权限，请联系管理员开通',
            }}
            onClick={handleInit}
          />
        ) : (
          <Tooltip title="编辑">
            <Button
              disabled={!hasEditAuth}
              icon={<EditOutlined />}
              size="small"
              type="text"
              style={{ width: 28, height: 28 }}
              className={hasEditAuth ? 'hover:!text-primary' : ''}
              onClick={handleInit}
            />
          </Tooltip>
        )
      }
      onOk={() => form.submit()}
    >
      <Form enableUnsavedWarning={false} form={form} onFinish={handleFinish}>
        <Form.Item
          label="账单项目命名"
          name="projectName"
          rules={[
            {
              required: true,
              whitespace: false,
              message: '请输入账单项目命名',
            },
          ]}
        >
          <Input placeholder="请输入账单项目名称" maxLength={30} />
        </Form.Item>
      </Form>
    </Modal>
  );
};
