import {
  Alert,
  Form,
  Input,
  message,
  Modal,
  Typography,
  useAuthProps,
} from '@slt/base-ui';
import type { NetQueryDataType } from '@slt/net-query';
import {
  BmsDistributionMallUpdateType,
  type BmsDistributionMallUpdateParams,
  type DistributionMallVO,
} from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';
import { useCallback, useMemo, useState } from 'react';
import { Fragment } from 'react/jsx-runtime';
import { defaultNoticeText } from './constants';
import type { EditNoticeModalFormData } from './types';

type Props = {
  mallInfo: DistributionMallVO | undefined;
  editable: boolean;
  mutateDistributionMallUpdate: (
    params: BmsDistributionMallUpdateParams,
  ) => Promise<NetQueryDataType<boolean>>;
  reload?: () => Promise<unknown>;
};

/**
 * @description 编辑公告
 * @author anye
 * @date 2024-12-05
 */
export const EditNoticeModal = (props: Props) => {
  const { mallInfo, editable, mutateDistributionMallUpdate, reload } = props;

  const [modalOpen, setModalOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const [form] = Form.useForm<EditNoticeModalFormData>();
  const { hasAuth: canEditNotice } = useAuthProps({
    authId: '718',
  });

  const canEdit = useMemo(() => {
    return editable && canEditNotice;
  }, [canEditNotice, editable]);

  const echoData = useCallback(() => {
    form.setFieldValue('notice', mallInfo?.notice || undefined);
  }, [mallInfo?.notice, form]);

  const showModal = useCallback(() => {
    setModalOpen(true);

    echoData();
  }, [echoData]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    form.resetFields();
  }, [form]);

  const onFormFinish = useCallback(
    async (values: EditNoticeModalFormData) => {
      const { notice } = values;

      setConfirmLoading(true);
      const { data } = await mutateDistributionMallUpdate({
        updateType: BmsDistributionMallUpdateType['修改公告'],
        notice,
      });
      setConfirmLoading(false);

      if (data) {
        message.success('公告更新成功');
        reload?.();
        closeModal();
      }
    },
    [closeModal, mutateDistributionMallUpdate, reload],
  );

  return (
    <Fragment>
      <Typography.Link className="shrink-0" onClick={showModal}>
        {canEdit ? '立即编辑' : '详情'}
      </Typography.Link>

      <Modal
        title={canEdit ? '编辑公告' : '公告详情'}
        open={modalOpen}
        type={canEdit ? 'edit' : 'view'}
        size="m"
        destroyOnClose
        confirmLoading={confirmLoading}
        okText="保存"
        cancelText={canEdit ? '取消' : '我知道了'}
        okButtonProps={{
          style: { display: canEdit ? 'initial' : 'none' },
        }}
        onOk={() => {
          form.submit();
        }}
        onCancel={closeModal}
      >
        {canEdit ? (
          <Alert
            className="mb-sm"
            message={defaultNoticeText}
            type="warning"
            showIcon
          />
        ) : null}

        <Form
          form={form}
          enableUnsavedWarning={false}
          disabled={!canEdit}
          onFinish={onFormFinish}
        >
          <Form.Item name="notice">
            <Input.TextArea
              placeholder={canEdit ? '请输入公告内容' : PLACEHOLDER}
              maxLength={500}
              showCount={canEdit}
              autoSize
            />
          </Form.Item>
        </Form>
      </Modal>
    </Fragment>
  );
};
