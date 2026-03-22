import { ConfigForm, Form, Modal, Typography } from '@slt/base-ui';
import type { QimenDockingStatusEnum } from '@slt/utils';
import { useApplyAndEdit } from './useApplyAndEdit';

type EditModalProps = {
  id: string;
  configType: string;
  type: 'edit' | 'online' | 'confirm';
  status: QimenDockingStatusEnum;
  reload: () => void;
};

export const EditModal = ({
  id,
  status,
  configType,
  type,
  reload,
}: EditModalProps) => {
  const {
    form,
    isMutating,
    formData,
    statusTag,
    editConfigList,
    handleInit,
    handleOk,
    isUpdating,
  } = useApplyAndEdit({ id, status, configType, type, reload });

  return (
    <Modal
      title="编辑"
      type="edit"
      onOk={handleOk}
      size="m"
      confirmLoading={isUpdating}
      onBeforeTrigger={handleInit}
      trigger={<Typography.Link authId="2077">编辑</Typography.Link>}
    >
      {statusTag}
      <Form
        form={form}
        loading={isMutating}
        enableUnsavedWarning={false}
        className="w-full overflow-x-hidden"
        labelCol={{ span: 3 }}
        initialValues={formData}
      >
        <ConfigForm list={editConfigList} proportion={1} />
      </Form>
    </Modal>
  );
};
