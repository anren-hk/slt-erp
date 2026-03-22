import { useCallback, useState } from 'react';
import {
  Alert,
  Button,
  Checkbox,
  Form,
  InfoCircleOutlined,
  Modal,
  msgWarn,
  SysTooltip,
  Tooltip,
  Typography,
} from '@slt/base-ui';
import { batchOperationConfirm } from '@slt/biz-ui';
import { hasOverlap } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  omsBusinessConfigGet,
  omsBusinessConfigUpdate,
  omsOrderDetailReverseApprove,
} from '@slt/services';
import { useOrderContext } from '../../../context/PageContext';
import { TurnException } from '../turnException/TurnException';
import { OrderStatus } from '../../../constants';

const tooltips = (
  <>
    <div>
      如果开启了自动审核功能，请使用转异常按钮代替反审核，否则反审核后还会被自动审核通过；
    </div>
    <div>
      分销/代销点击【反审核】，会撤回已推送的供应商订单并将订单恢复至待审核状态；
    </div>
    <div>
      供销/普通订单点击【反审核】，会将订单从发货中状态恢复至待审核状态。
    </div>
  </>
);

/**反审核 */
export const ReverseApprove = () => {
  const [visible, setVisible] = useState(false);

  const [form] = Form.useForm<{ antiConfirmNoAutoConfirm: boolean }>();

  const { onReload, getCheckedRows } = useOrderContext();

  const { mutate: reverseApproveOrder, isMutating: isLoading } = useMutation(
    omsOrderDetailReverseApprove,
  );
  const { mutate: getOrderSettingConf } = useMutation(omsBusinessConfigGet);
  const {
    mutate: updateOrderSettingConf,
    isMutating: isUpdateOrderSettingLoading,
  } = useMutation(omsBusinessConfigUpdate);

  /**订单设置配置 */
  const queryOrderSettingConf = useCallback(async () => {
    const res = await getOrderSettingConf({ group: 1 });
    if (res.success && res.data) {
      const { antiConfirmNoAutoConfirm = 0 } = res.data;
      form.setFieldsValue({
        antiConfirmNoAutoConfirm: Boolean(antiConfirmNoAutoConfirm),
      });
    }
  }, [form, getOrderSettingConf]);

  const showModal = useCallback(() => {
    const selected = getCheckedRows();
    if (selected?.selectedRows) {
      const selectedRowStatus = selected?.selectedRows?.map(
        (item) => item.orderStatus,
      );
      if (
        hasOverlap(
          [OrderStatus.Delivering, OrderStatus.ProcessingPayment],
          selectedRowStatus || [],
        )
      ) {
        void queryOrderSettingConf();
        setVisible(true);
      } else {
        msgWarn('您选中的订单不是【发货中】、【支付中】状态，请重新选择');
      }
    }
  }, [getCheckedRows, queryOrderSettingConf]);

  const handleCancel = useCallback(() => {
    form.resetFields();
    setVisible(false);
  }, [form]);

  const handleOk = useCallback(async () => {
    const { antiConfirmNoAutoConfirm = false } = await form.validateFields();
    const params = {
      saleOrderIdList: getCheckedRows()?.selectedRowKeys,
    };
    await updateOrderSettingConf({
      group: 1,
      antiConfirmNoAutoConfirm: Number(antiConfirmNoAutoConfirm),
    });
    const response = await reverseApproveOrder(params);
    if (response.success) {
      batchOperationConfirm({
        response: response,
        tableId: '1748929814',
        copyKey: 'key',
        reload: onReload,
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
  }, [
    form,
    getCheckedRows,
    handleCancel,
    onReload,
    reverseApproveOrder,
    updateOrderSettingConf,
  ]);

  const footer = useCallback(() => {
    return (
      <>
        <Button onClick={handleCancel}>取消</Button>
        <TurnException onClose={handleCancel} />
        <Button
          type="primary"
          loading={isLoading || isUpdateOrderSettingLoading}
          onClick={handleOk}
        >
          确定
        </Button>
      </>
    );
  }, [handleCancel, handleOk, isLoading, isUpdateOrderSettingLoading]);

  return (
    <>
      <Typography.Text onClick={showModal} authId="756">
        反审核
        <SysTooltip title={tooltips} />
      </Typography.Text>
      <Modal
        type="edit"
        size="s"
        title="反审核"
        open={visible}
        destroyOnClose
        onCancel={handleCancel}
        footer={footer}
      >
        <Alert
          message="反审核后订单状态将变为待审核，是否确认反审核？"
          description={
            <>
              如果开启了自动审核功能，建议使用
              <Typography.Link>转异常</Typography.Link>
              ，防止订单被再次自动审核。
            </>
          }
          type="warning"
          showIcon
          className="mb-sm"
        />
        <Form enableUnsavedWarning={false} name="reverseApprove" form={form}>
          <Form.Item
            label=""
            name="antiConfirmNoAutoConfirm"
            valuePropName="checked"
          >
            <Checkbox>
              反审核后不允许自动审核
              <Tooltip title="全局参数，影响所有用户，请谨慎修改，修改后其他用户需刷新页面">
                <InfoCircleOutlined className="relative top-[1px] ml-xxs text-base" />
              </Tooltip>
            </Checkbox>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
