import { Button, Flex, Form, message, Modal, Typography } from '@slt/base-ui';
import { enumTransformMap } from '@slt/base-utils';
import { type NetQueryDataType } from '@slt/net-query';
import {
  MarketBannerZoneType,
  type BmsBannerBossAddOrUpdateParams,
} from '@slt/services';
import { isNil } from 'lodash-es';
import { Fragment, useCallback, useState } from 'react';
import { maxEnableBannerCount } from '../constants';
import type { BannerZoneAddOrEditFormData } from '../types';
import { AddOrEditView } from './AddOrEditView';
import { formatAddOrEditParams } from './utils';

type Props = {
  zoneType: MarketBannerZoneType;
  reload: () => Promise<void>;
  mutateBannerAddOrUpdate: (
    data: BmsBannerBossAddOrUpdateParams,
  ) => Promise<NetQueryDataType<boolean>>;
  mutateBannerCountEnable: (data: {
    type: MarketBannerZoneType;
  }) => Promise<NetQueryDataType<number>>;
};

/**
 * @description banner专区新增弹窗
 * @author anye
 * @date 2024-12-11
 */
export const AddModal = (props: Props) => {
  const { zoneType, reload, mutateBannerAddOrUpdate, mutateBannerCountEnable } =
    props;

  const [modalOpen, setModalOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const [form] = Form.useForm<BannerZoneAddOrEditFormData>();

  const showModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setConfirmLoading(false);
    form.resetFields();
  }, [form]);

  const confirmSave = useCallback(
    async (params: BmsBannerBossAddOrUpdateParams) => {
      setConfirmLoading(true);
      const { success, data } = await mutateBannerAddOrUpdate(params);
      setConfirmLoading(false);

      if (success && data) {
        message.success('新增成功');
        reload();
        closeModal();
      }
    },
    [closeModal, mutateBannerAddOrUpdate, reload],
  );

  const onFormFinish = useCallback(
    async (values: BannerZoneAddOrEditFormData) => {
      setConfirmLoading(true);
      const { data: enableCount } = await mutateBannerCountEnable({
        type: zoneType,
      });
      setConfirmLoading(false);

      const params = formatAddOrEditParams(values, zoneType);

      if (!isNil(enableCount) && enableCount >= maxEnableBannerCount) {
        Modal.confirm({
          title: '温馨提示',
          content: (
            <Flex vertical>
              <Typography.Paragraph>
                最多添加{maxEnableBannerCount}个启用状态的banner
              </Typography.Paragraph>
              <Typography.Paragraph className="text-description">
                可以先保存为停用状态，停用当前其他启用状态的banner后，再启用当前banner
              </Typography.Paragraph>
            </Flex>
          ),
          okText: '保存并停用',
          onOk: () => confirmSave(params),
        });
      } else {
        await confirmSave(params);
      }
    },
    [confirmSave, mutateBannerCountEnable, zoneType],
  );

  return (
    <Fragment>
      <Button type="primary" onClick={showModal}>
        新增
      </Button>

      <Modal
        type="edit"
        size="l"
        title={`新增${enumTransformMap(MarketBannerZoneType)[zoneType]}banner`}
        open={modalOpen}
        destroyOnClose
        confirmLoading={confirmLoading}
        onOk={() => {
          form.submit();
        }}
        onCancel={closeModal}
      >
        <AddOrEditView type="add" form={form} onFormFinish={onFormFinish} />
      </Modal>
    </Fragment>
  );
};
