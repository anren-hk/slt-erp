import { useCallback, useState } from 'react';
import {
  Form,
  Input,
  Modal,
  msgSuccess,
  Radio,
  Typography,
} from '@slt/base-ui';
import {
  omsOrderBatchRemarkModifyAsync,
  type OmsOrderBatchRemarkModifyParams,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { useOrderContext } from '../../../context/PageContext';
import { ASYNC_API_SUCCESS_TIPS } from '@slt/utils';

type EditSystemRemarkFormValues = {
  orderRangeType: number;
  appendFlag: number;
  remark?: string;
};

/**批量修改系统备注 */
export const EditSystemRemark = () => {
  const [visible, setVisible] = useState(false);
  const [selectedNum, setSelectedNum] = useState(0);

  const { mutate: batchModifyRemarkAsync, isMutating } = useMutation(
    omsOrderBatchRemarkModifyAsync,
  );

  const { queryParams, tableRef, onReload } = useOrderContext();
  const [form] = Form.useForm<EditSystemRemarkFormValues>();
  const appendFlag = Form.useWatch('appendFlag', form);

  const showModal = useCallback(() => {
    const { selectedRowKeys = [] } = tableRef?.current?.getSelectedRows() || {};
    setVisible(true);
    setSelectedNum(selectedRowKeys?.length || 0);
    if (!selectedRowKeys?.length) {
      form.setFieldsValue({
        orderRangeType: 2,
      });
    }
  }, [form, tableRef]);

  const handleCancel = useCallback(() => {
    form.resetFields();
    setVisible(false);
    setSelectedNum(0);
  }, [form]);

  const handleSubmit = useCallback(
    async (params: OmsOrderBatchRemarkModifyParams) => {
      const res = await batchModifyRemarkAsync(params);
      if (res.success) {
        msgSuccess(ASYNC_API_SUCCESS_TIPS);
        handleCancel();
        onReload();
      }
    },
    [batchModifyRemarkAsync, handleCancel, onReload],
  );

  const handleOk = useCallback(() => {
    void form.validateFields().then((values) => {
      const { appendFlag, orderRangeType, remark = '' } = values;
      const { selectedRowKeys = [] } =
        tableRef?.current?.getSelectedRows() || {};

      const params = {
        appendFlag: Boolean(appendFlag),
        saleOrderIdList: orderRangeType === 1 ? selectedRowKeys : undefined,
        saleOrderPageQuery:
          orderRangeType === 2
            ? { ...queryParams, page: undefined, pageSize: undefined }
            : undefined,
        remark,
      };

      if (!appendFlag && !remark) {
        Modal.confirm({
          title: '提示',
          content:
            '您选择覆盖备注并且未输入备注内容，将会清空订单已有系统备注，是否确认清空？',
          onOk: () => {
            void handleSubmit(params);
          },
        });
      } else {
        void handleSubmit(params);
      }
    });
  }, [form, handleSubmit, queryParams, tableRef]);

  return (
    <>
      <Typography.Link onClick={showModal} authId="764">
        修改系统备注
      </Typography.Link>
      <Modal
        type="edit"
        size="s"
        title="修改系统备注"
        open={visible}
        confirmLoading={isMutating}
        destroyOnClose
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <Form enableUnsavedWarning={false} name="editSystemRemark" form={form}>
          <Form.Item
            label="订单范围"
            name="orderRangeType"
            rules={[{ required: true, message: '请选择订单范围' }]}
            initialValue={1}
            className="mb-sm"
            colon
          >
            <Radio.Group>
              <Radio value={1} disabled={!selectedNum}>
                选中的订单（
                <span className="text-error">{selectedNum}</span>）
              </Radio>
              <Radio value={2}>符合当前查询条件的订单</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            label="备注内容"
            name="appendFlag"
            rules={[{ required: true, message: '请选择' }]}
            initialValue={1}
            style={{ marginBottom: 4 }}
            colon
          >
            <Radio.Group>
              <Radio value={1}>追加</Radio>
              <Radio value={0}>覆盖</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            label=""
            name="remark"
            rules={[{ required: !!appendFlag, message: '请输入备注内容' }]}
          >
            <Input.TextArea maxLength={300} placeholder="请输入备注内容" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
