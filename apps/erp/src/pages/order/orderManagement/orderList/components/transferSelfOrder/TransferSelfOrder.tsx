import { useCallback, useState } from 'react';
import { Modal, Typography } from '@slt/base-ui';
import { batchOperationConfirm } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { omsOrderTransferSelf, type SaleOrderPageDTO } from '@slt/services';
import { useOrderContext } from '../../../context/PageContext';
import { OrderStatus } from '../../../constants';
import { isNil } from 'lodash-es';

/**批量转自己发货 */
export const TransferSelfOrder = () => {
  const [visible, setVisible] = useState(false);
  const { getCheckedRows, onReload } = useOrderContext();

  const { mutate: orderTransferSelf, isMutating } =
    useMutation(omsOrderTransferSelf);

  const handleCheck = useCallback((selectedRows: SaleOrderPageDTO[]) => {
    /**
     *  不允许转自发-存在任何一种情况都不允许转自发
     1、orderStatus订单状态，已发货5、已取消6
     2、exceptionId订单异常，部分付款7、线上锁定15
     3、businessType 自发订单包括：普通订单-1、换货订单-2、补发订单-3、线下订单-4、普通订单,供销订单-5、换货订单,供销订单-8、补发订单,供销订单-11、线下订单,供销订单-14
     */
    const result = selectedRows?.some((item) => {
      const { orderStatus, businessType, exceptionId } = item;
      return (
        (!isNil(orderStatus) &&
          [OrderStatus.Delivered, OrderStatus.Cancel].includes(+orderStatus)) ||
        (!isNil(exceptionId) && [7, 15].includes(+exceptionId)) ||
        (!isNil(businessType) &&
          [1, 2, 3, 4, 5, 8, 11, 14].includes(+businessType))
      );
    });
    return result;
  }, []);

  const showModal = () => {
    const selected = getCheckedRows();
    if (selected?.selectedRowKeys) {
      if (handleCheck(selected?.selectedRows)) {
        Modal.warning({
          title: '转自己发货',
          content:
            '转自己发货只针对【分销订单】，请选择待付款、待审核、发货中、异常状态的【分销订单】进行操作',
          okText: '关闭',
        });
      } else {
        setVisible(true);
      }
    }
  };

  const handleCancel = () => {
    setVisible(false);
  };

  const handleOk = async () => {
    const selected = getCheckedRows();
    const params = {
      ids: selected?.selectedRowKeys,
    };
    const res = await orderTransferSelf(params);
    if (res.success) {
      handleCancel();
      batchOperationConfirm({
        response: res,
        tableId: 'batchOperateResultList',
        copyKey: 'key',
        reload: onReload,
        getTableColumns: () => [
          {
            title: '订单号',
            key: 'key',
            dataIndex: 'key',
            width: 100,
          },
          {
            title: '失败原因',
            key: 'failReason',
            dataIndex: 'failReason',
            width: 100,
          },
        ],
      });
    }
  };

  return (
    <>
      <Typography.Link onClick={showModal} authId="778">
        转自己发货
      </Typography.Link>
      <Modal
        type="edit"
        size="s"
        title="转自己发货"
        open={visible}
        confirmLoading={isMutating}
        destroyOnClose
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <div>是否确认取消选中订单的分销属性，改由自己发货？</div>
        <div className="mt-xs text-description">
          如果订单已审核推送至供应商发货，操作转自己发货后订单将会被撤回
        </div>
      </Modal>
    </>
  );
};
