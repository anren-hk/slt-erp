import { useCallback, useState } from 'react';
import { Flex, Modal, msgSuccess, Spin, Typography } from '@slt/base-ui';
import { batchOperationConfirm } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { tmsWaybillCreateLogistics } from '@slt/services';
import { usePrintShipmentContext } from '@/pages/printShipment/context/PageContext';

/**获取电子面单 */
export const LogisticsWayBillModal = () => {
  const [visible, setVisible] = useState(false);

  const { mutate: createLogistics, isMutating } = useMutation(
    tmsWaybillCreateLogistics,
  );

  const { getCheckedRows, onReload } = usePrintShipmentContext();

  const handleCancel = useCallback(() => {
    setVisible(false);
  }, []);

  const handleRefresh = useCallback(() => {
    handleCancel();
    onReload();
  }, [handleCancel, onReload]);

  const showModal = useCallback(async () => {
    const selected = getCheckedRows();
    if (selected?.selectedRowKeys) {
      setVisible(true);
      const orderIds = selected?.selectedRowKeys;
      const res = await createLogistics({ orderIds });
      if (res.success) {
        const { allSuccess, total, success } = res?.data || {};
        //全部成功
        if (allSuccess && total === success) {
          msgSuccess(
            <>
              成功获取<span className="text-primary">{total}</span>个物流单号
            </>,
          );
          handleRefresh();
        } else {
          batchOperationConfirm({
            response: res,
            tableId: 'batchOperateResultList',
            copyKey: 'key',
            reload: handleRefresh,
            getTableColumns: () => [
              {
                title: '订单号',
                key: 'key',
                dataIndex: 'key',
                width: '40%',
              },
              {
                title: '失败原因',
                key: 'failReason',
                dataIndex: 'failReason',
                width: '50%',
              },
            ],
          });
          handleCancel();
        }
      }
    }
  }, [createLogistics, getCheckedRows, handleCancel, handleRefresh]);

  return (
    <>
      <Typography.Link onClick={showModal} authId="2020">
        获取电子面单
      </Typography.Link>
      <Modal
        type="edit"
        size="s"
        title="获取电子面单"
        open={visible}
        destroyOnClose
        onCancel={handleCancel}
        footer={false}
      >
        <Flex justify="center" align="center" className="h-[120px]" vertical>
          <Spin spinning={isMutating} />
          <Typography.Text className="mt-xs text-lg">
            获取电子面单中，请稍后...
          </Typography.Text>
        </Flex>
      </Modal>
    </>
  );
};
