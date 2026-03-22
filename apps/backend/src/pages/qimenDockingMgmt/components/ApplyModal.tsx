import {
  ConfigForm,
  Form,
  Modal,
  Typography,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import type { QimenDockingStatusEnum } from '@slt/utils';
import { QimenConfigTypeEnum } from '@slt/utils';
import { useMemo } from 'react';
import { useApplyAndEdit } from './useApplyAndEdit';

type ApplyModalProps = {
  id: string;
  status: QimenDockingStatusEnum;
  type: 'edit' | 'online' | 'confirm';
  configType: string;
  reload: () => void;
};

export const ApplyModal = ({
  id,
  status,
  type,
  configType,
  reload,
}: ApplyModalProps) => {
  const {
    form,
    isMutating,
    statusTag,
    formData,
    confirmConfigList,
    onlineConfigList,
    handleOk,
    handleInit,
    isApplying,
  } = useApplyAndEdit({
    id,
    status,
    configType,
    type,
    reload,
  });

  const optionTitle = type === 'confirm' ? '确认' : '上线';
  const authId = type === 'confirm' ? '2078' : '2079';
  const configList = type === 'online' ? onlineConfigList : confirmConfigList;

  return (
    <Modal
      title={optionTitle}
      type="edit"
      onOk={handleOk}
      size="m"
      confirmLoading={isApplying}
      onBeforeTrigger={handleInit}
      trigger={<Typography.Link authId={authId}>{optionTitle}</Typography.Link>}
    >
      {configType === QimenConfigTypeEnum['WMS'] ? statusTag : null}
      <Form
        form={form}
        loading={isMutating}
        enableUnsavedWarning={false}
        className="w-full overflow-x-hidden"
        labelCol={{ span: 3 }}
        initialValues={formData}
      >
        <ConfigForm list={configList} proportion={1} />
      </Form>
    </Modal>
  );
};
