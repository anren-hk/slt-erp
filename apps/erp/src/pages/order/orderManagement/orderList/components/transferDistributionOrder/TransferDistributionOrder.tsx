import { useCallback, useState } from 'react';
import { Checkbox, Form, Modal, Typography, msgSuccess } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  omsOrderTransferDistributionAsync,
  type SaleOrderPageDTO,
} from '@slt/services';
import { useOrderContext } from '../../../context/PageContext';
import { OrderStatus } from '../../../constants';
import { ASYNC_API_SUCCESS_TIPS } from '@slt/utils';
import { isNil } from 'lodash-es';

/**批量转分销订单 */
export const TransferDistributionOrder = () => {
  const [visible, setVisible] = useState(false);
  const [showCheckbox, setShowCheckbox] = useState(false);

  const [form] = Form.useForm<{ forceDistribution: boolean }>();
  const { getCheckedRows, onReload } = useOrderContext();

  const { mutate: orderTransferDistributionAsync, isMutating } = useMutation(
    omsOrderTransferDistributionAsync,
  );

  const handleCheck = useCallback((selectedRows: SaleOrderPageDTO[]) => {
    /**是否包含发货中订单 */
    const isIncludeDelivering = selectedRows?.some(
      (item) =>
        item.orderStatus &&
        OrderStatus.Delivering === (+item.orderStatue as OrderStatus),
    );
    setShowCheckbox(isIncludeDelivering);

    /**
    不允许转分销-存在任何一种情况都不允许转分销
    1、orderStatus订单状态，已发货5、已取消6
    2、exceptionId订单异常，部分付款7、不明确分销8、线上锁定15
    3、businessType 分销订单包括：普通订单,分销订单-6、普通订单,代销订单-7、换货订单,代销订单-10、补发订单,分销订单-12、补发订单,代销订单-13、线下订单,分销订单-15、线下订单,代销订单-16
     */
    const result = selectedRows?.some((item) => {
      const { orderStatus, businessType, exceptionId } = item;
      return (
        (!isNil(orderStatus) &&
          [OrderStatus.Delivered, OrderStatus.Cancel].includes(+orderStatus)) ||
        (!isNil(exceptionId) && [7, 8, 15].includes(+exceptionId)) ||
        (!isNil(businessType) &&
          [6, 7, 10, 12, 13, 15, 16].includes(+businessType))
      );
    });
    return result;
  }, []);

  const showModal = () => {
    const selected = getCheckedRows();
    if (selected?.selectedRowKeys) {
      if (handleCheck(selected?.selectedRows)) {
        Modal.warning({
          title: '转分销订单',
          content:
            '转分销订单只针对【自发订单】，请选择待付款、待审核、发货中、异常状态的【自发订单】进行操作',
          okText: '关闭',
        });
      } else {
        setVisible(true);
      }
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setVisible(false);
    setShowCheckbox(false);
  };

  const handleOk = () => {
    void form.validateFields().then(async (values) => {
      const selected = getCheckedRows();
      const params = {
        ...values,
        ids: selected?.selectedRowKeys,
      };
      const res = await orderTransferDistributionAsync(params);
      if (res.success) {
        handleCancel();
        msgSuccess(ASYNC_API_SUCCESS_TIPS);
        onReload();
      }
    });
  };

  return (
    <>
      <Typography.Link onClick={showModal} authId="779">
        转分销订单
      </Typography.Link>
      <Modal
        type="edit"
        size="s"
        title="转分销订单"
        open={visible}
        confirmLoading={isMutating}
        destroyOnClose
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <Form
          enableUnsavedWarning={false}
          name="transferDistributionOrder"
          form={form}
        >
          <div className="mb-xs">
            是否确认把选中的【自发订单】转成【分销订单】，由供应商发货
          </div>
          {showCheckbox ? (
            <Form.Item
              label=""
              name="forceDistribution"
              valuePropName="checked"
            >
              <Checkbox className="text-red">
                将发货中的自发订单也强制转为分销订单，改由供应商发货
              </Checkbox>
            </Form.Item>
          ) : null}
        </Form>
      </Modal>
    </>
  );
};
