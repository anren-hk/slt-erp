import { Form, message, Modal, Typography } from '@slt/base-ui';
import { enumTransformMap } from '@slt/base-utils';
import { useMutation, type NetQueryDataType } from '@slt/net-query';
import {
  bmsBannerBossDetailById,
  MarketBannerZoneType,
  type BmsBannerBossAddOrUpdateParams,
  type BmsBannerBossPageDTO,
} from '@slt/services';
import { Fragment, useCallback, useState } from 'react';
import type { BannerZoneAddOrEditFormData } from '../types';
import { AddOrEditView } from './AddOrEditView';
import { formatAddOrEditParams, formatFormValues } from './utils';

type Props = {
  record: BmsBannerBossPageDTO;
  zoneType: MarketBannerZoneType;
  reload: () => Promise<void>;
  mutateBannerAddOrUpdate: (
    data: BmsBannerBossAddOrUpdateParams,
  ) => Promise<NetQueryDataType<boolean>>;
};

/**
 * @description banner专区编辑弹窗
 * @author anye
 * @date 2024-12-11
 */
export const EditModal = (props: Props) => {
  const { record, zoneType, reload, mutateBannerAddOrUpdate } = props;
  const { id, preset } = record;
  const isPreset = preset === 1;

  const [modalOpen, setModalOpen] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const [form] = Form.useForm<BannerZoneAddOrEditFormData>();

  const { mutate: mutateBannerDetailById } = useMutation(
    bmsBannerBossDetailById,
  );

  const echoData = useCallback(async () => {
    const { success, data } = await mutateBannerDetailById({ id });

    if (success && data) {
      form.setFieldsValue(formatFormValues(data));
    }
  }, [form, id, mutateBannerDetailById]);

  const showModal = useCallback(async () => {
    setModalOpen(true);

    setFormLoading(true);
    await echoData();
    setFormLoading(false);
  }, [echoData]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    form.resetFields();
  }, [form]);

  const onFormFinish = useCallback(
    async (values: BannerZoneAddOrEditFormData) => {
      setConfirmLoading(true);
      const { success, data } = await mutateBannerAddOrUpdate(
        formatAddOrEditParams(values, zoneType, id),
      );
      setConfirmLoading(false);

      if (success && data) {
        message.success('编辑成功');
        reload();
        closeModal();
      }
    },
    [closeModal, id, mutateBannerAddOrUpdate, reload, zoneType],
  );

  return (
    <Fragment>
      <Typography.Link onClick={showModal}>编辑</Typography.Link>

      <Modal
        type="edit"
        size="l"
        title={`编辑${enumTransformMap(MarketBannerZoneType)[zoneType]}banner`}
        open={modalOpen}
        destroyOnClose
        confirmLoading={confirmLoading}
        onOk={() => {
          form.submit();
        }}
        onCancel={closeModal}
      >
        <AddOrEditView
          type="edit"
          isPreset={isPreset}
          form={form}
          formLoading={formLoading}
          onFormFinish={onFormFinish}
        />
      </Modal>
    </Fragment>
  );
};
