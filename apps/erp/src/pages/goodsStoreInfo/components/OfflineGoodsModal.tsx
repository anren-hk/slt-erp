import { Flex, message, Modal, Radio, Space, Typography } from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicDistributionBatchOffline,
  DistributionOfflineType,
} from '@slt/services';
import {
  useCallback,
  useState,
  type ReactElement,
  type RefObject,
} from 'react';

/** 下架商品弹窗 */

interface Props {
  id?: string;
  trigger: ReactElement;
  tableRef: RefObject<BizTableRef<any>>;
}

export const OfflineGoodsModal = (props: Props) => {
  const { trigger, tableRef, id } = props;

  const [offlineType, setOfflineType] = useState<DistributionOfflineType>(
    DistributionOfflineType['仅下架'],
  );
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [selectedCount, setSelectedCount] = useState<number>();

  const { mutate: mutateOfflineGoods } = useMutation(
    basicDistributionBatchOffline,
  );

  const handleBeforeTrigger = () => {
    if (!id) {
      // 批量上架
      const selectedRowKeys =
        tableRef.current?.getSelectedRows().selectedRowKeys;

      if (!selectedRowKeys?.length) {
        message.info('请先勾选数据');
        return false;
      }

      setSelectedCount(selectedRowKeys.length);
    }

    return true;
  };

  const handleOk = useCallback(
    async (cb: () => void) => {
      const ids = id
        ? [id]
        : (tableRef.current?.getSelectedRows().selectedRowKeys ?? []);

      setConfirmLoading(true);
      const { success, data: resData } = await mutateOfflineGoods({
        type: offlineType,
        ids,
      });
      setConfirmLoading(false);

      if (success && resData) {
        if (id) {
          message.success('下架成功');
        } else {
          message.success(`已成功下架 ${resData.success} 个商品`);
        }

        tableRef.current?.reload();
        cb();
      }
    },
    [id, mutateOfflineGoods, offlineType, tableRef],
  );

  const onModalCancel = useCallback(() => {
    setOfflineType(DistributionOfflineType['仅下架']);
    setSelectedCount(undefined);
  }, []);

  return (
    <Modal
      type="edit"
      title={id ? '下架商品' : '批量下架'}
      trigger={trigger}
      destroyOnClose
      confirmLoading={confirmLoading}
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
      onCancel={onModalCancel}
    >
      <Flex vertical gap={16}>
        {selectedCount ? (
          <Typography.Text className="text-base">
            已选&nbsp;
            <Typography.Text className="text-primary">
              {selectedCount}
            </Typography.Text>
            &nbsp;个商品
          </Typography.Text>
        ) : null}

        <Radio.Group
          value={offlineType}
          onChange={(e) => setOfflineType(e.target.value)}
        >
          <Space direction="vertical" size={16}>
            <Radio value={DistributionOfflineType['仅下架']}>
              <Flex vertical>
                <Typography.Text className="text-base">
                  仅下架商品
                </Typography.Text>
                <Typography.Text className="text-description">
                  下架后，该商品不在【选品市场】和【分销商城】展示，分销商依然可以推单
                </Typography.Text>
              </Flex>
            </Radio>
            <Radio value={DistributionOfflineType['下架商品并停止供货']}>
              <Flex vertical>
                <Typography.Text className="text-base">
                  下架商品并停止供货
                </Typography.Text>
                <Typography.Text className="text-description">
                  下架后，该商品不在【选品市场】和【分销商城】展示，并且分销商不可再推单
                </Typography.Text>
              </Flex>
            </Radio>
          </Space>
        </Radio.Group>
      </Flex>
    </Modal>
  );
};
