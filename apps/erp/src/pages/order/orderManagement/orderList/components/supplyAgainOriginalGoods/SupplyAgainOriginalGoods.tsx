import { useCallback, useState } from 'react';
import { Checkbox, Form, Modal, Typography } from '@slt/base-ui';
import { batchOperationConfirm } from '@slt/biz-ui';
import {
  omsSaleOrderReissueCheck,
  omsSaleOrderReissueExecute,
  type OmsSaleOrderReissueCheckParams,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { useOrderContext } from '../../../context/PageContext';

/**补发原商品 */
export const SupplyAgainOriginalGoods = () => {
  const [visible, setVisible] = useState(false);

  const [form] = Form.useForm<{ refundSucParticipate: boolean }>();
  const { tableRef, onReload, getCheckedRows } = useOrderContext();

  const { mutate: saleOrderReissueCheck, isMutating: isCheckLoading } =
    useMutation(omsSaleOrderReissueCheck);

  const { mutate: saleOrderReissueExecute, isMutating } = useMutation(
    omsSaleOrderReissueExecute,
  );

  const showModal = useCallback(() => {
    const { selectedRowKeys = [] } = getCheckedRows() || {};
    if (selectedRowKeys?.length) {
      setVisible(true);
    }
  }, [getCheckedRows]);

  const handleCancel = useCallback(() => {
    form.resetFields();
    setVisible(false);
  }, [form]);

  const onSaleOrderReissueExecute = useCallback(
    async (params: OmsSaleOrderReissueCheckParams) => {
      const res = await saleOrderReissueExecute(params);
      if (res.success) {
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
      }
    },
    [onReload, saleOrderReissueExecute],
  );

  const handleOk = useCallback(() => {
    void form.validateFields().then(async (values) => {
      const { refundSucParticipate = false } = values;
      const { selectedRowKeys = [] } =
        tableRef?.current?.getSelectedRows() || {};
      const params = {
        saleOrderIdList: selectedRowKeys,
        refundSucParticipate,
      };
      const res = await saleOrderReissueCheck(params);
      if (res.success) {
        handleCancel();
        if (res.data?.allSuccess) {
          void onSaleOrderReissueExecute(params);
        } else {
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
                width: '40%',
              },
              {
                title: '失败原因',
                key: 'failReason',
                dataIndex: 'failReason',
                width: '50%',
              },
            ],
            continueCallback: () => onSaleOrderReissueExecute(params),
          });
        }
      }
    });
  }, [
    form,
    handleCancel,
    onReload,
    onSaleOrderReissueExecute,
    saleOrderReissueCheck,
    tableRef,
  ]);

  return (
    <>
      <Typography.Link onClick={showModal}>补发原商品</Typography.Link>
      <Modal
        type="edit"
        size="s"
        title="补发原商品"
        open={visible}
        confirmLoading={isCheckLoading || isMutating}
        destroyOnClose
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <Typography.Text>
          是否确认创建补发售后单并自动审核生成新的补发订单？
        </Typography.Text>
        <Form id="1765506354" enableUnsavedWarning={false} form={form}>
          <Form.Item
            label=""
            name="refundSucParticipate"
            valuePropName="checked"
          >
            <Checkbox>退款成功的商品也参与补发</Checkbox>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
