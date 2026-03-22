import { useCallback, useState, type ReactNode } from 'react';
import {
  Form,
  Input,
  Modal,
  msgInfo,
  msgSuccess,
  Radio,
  Typography,
} from '@slt/base-ui';
import { type OmsOrderBatchRemarkModifyParams } from '@slt/services';
import { purchaseOrStockBillBatchUpdateRemark } from '@slt/services';
import { useMutation, type ReqFunc } from '@slt/net-query';
import type { BillTypeEnum } from '@slt/utils';
import type { BizTableRef } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';

type EditSystemRemarkFormValues = {
  billType: BillTypeEnum;
  appendFlag: number;
  remark?: string;
};

type IProps<T extends CommonRecord = CommonRecord> = {
  tableRef: React.RefObject<BizTableRef<T>>;
  authId?: string;
  billType: BillTypeEnum;
  updateRemarkRequest?: ReqFunc;
  trigger?: string | ReactNode;
  modalTitle?: string;
};

/**批量修改备注 */
export const UpdateRemark = <T extends CommonRecord = CommonRecord>(
  props: IProps<T>,
) => {
  const {
    tableRef,
    authId,
    updateRemarkRequest = purchaseOrStockBillBatchUpdateRemark,
    trigger = '修改单据备注',
    modalTitle = '修改备注',
    billType,
  } = props;
  const [visible, setVisible] = useState(false);

  const { mutate: batchModifyRemarkAsync, isMutating } =
    useMutation(updateRemarkRequest);

  const [form] = Form.useForm<EditSystemRemarkFormValues>();
  const appendFlag = Form.useWatch('appendFlag', form);

  const showModal = useCallback(() => {
    const { selectedRowKeys = [] } = tableRef?.current?.getSelectedRows() || {};
    if (!selectedRowKeys?.length) {
      msgInfo('请选择单据');
      return;
    }

    setVisible(true);
  }, []);

  const handleCancel = useCallback(() => {
    form.resetFields();
    setVisible(false);
  }, [form]);

  const handleSubmit = useCallback(
    async (params: OmsOrderBatchRemarkModifyParams) => {
      const res = await batchModifyRemarkAsync(params);
      if (res.success) {
        msgSuccess('更新备注成功');
        handleCancel();
        tableRef?.current?.reload();
      }
    },
    [batchModifyRemarkAsync, handleCancel, tableRef],
  );

  const handleOk = useCallback(() => {
    void form.validateFields().then((values) => {
      const { appendFlag, remark = '' } = values;
      const { selectedRowKeys = [] } =
        tableRef?.current?.getSelectedRows() || {};

      const params = {
        append: Boolean(appendFlag),
        billIdList: selectedRowKeys,
        billType: billType,
        remark,
      };

      void handleSubmit(params);
    });
  }, [form, handleSubmit, tableRef, billType]);

  return (
    <>
      <Typography.Link onClick={showModal} authId={authId}>
        {trigger}
      </Typography.Link>
      <Modal
        type="edit"
        size="s"
        title={modalTitle}
        open={visible}
        confirmLoading={isMutating}
        destroyOnClose
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <Form enableUnsavedWarning={false} name="updateRemark" form={form}>
          <Form.Item
            label="修改方式"
            name="appendFlag"
            rules={[{ required: true, message: '请选择' }]}
            initialValue={0}
            style={{ marginBottom: 4 }}
            colon
          >
            <Radio.Group>
              <Radio value={0}>覆盖</Radio>
              <Radio value={1}>追加</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            label="单据备注"
            name="remark"
            rules={[{ required: false, message: '请输入单据备注' }]}
          >
            <Input.TextArea
              showCount
              maxLength={200}
              placeholder="请输入单据备注"
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
