import { useState } from 'react';
import { Form, Input, Modal, Radio, Typography } from '@slt/base-ui';
import { omsSaleOrderFlagModify } from '@slt/services';
import { useMutation } from '@slt/net-query';
import { useOrderContext } from '../../context/PageContext';
import { FlagRadioGroup } from '@/components/biz';
import { batchOperationConfirm } from '@slt/biz-ui';
import { flagColorOptions } from '../../constants';

/**批量修改卖家备注&旗帜
 * @deprecated 组件未使用
 */
export const EditSellerRemarkAndFlag = () => {
  const [visible, setVisible] = useState(false);

  const [form] = Form.useForm<any>();

  const { getCheckedRows, onReload } = useOrderContext();

  const { mutate: editOrderFlagOrRemark } = useMutation(omsSaleOrderFlagModify);

  const showModal = () => {
    const selected = getCheckedRows();
    if (selected?.selectedRowKeys) {
      setVisible(true);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setVisible(false);
  };

  const handleOk = () => {
    form.validateFields().then(async (values) => {
      const { append, ...rest } = values;
      const selected = getCheckedRows();
      const params = {
        ...rest,
        append: Boolean(append),
        ids: selected?.selectedRowKeys,
      };
      const res = await editOrderFlagOrRemark(params);
      if (res.success) {
        handleCancel();
        batchOperationConfirm({
          response: res,
          tableId: 'systemOrder',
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
    });
  };

  return (
    <>
      <Typography.Link onClick={showModal}>修改卖家备注/旗帜</Typography.Link>
      <Modal
        type="edit"
        size="s"
        title="修改卖家备注/旗帜"
        open={visible}
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <Form name="editSystemRemark" form={form}>
          <Form.Item
            label="旗帜"
            name="sellerFlag"
            rules={[{ required: true, message: '请选择旗帜' }]}
            initialValue={0}
          >
            <FlagRadioGroup options={flagColorOptions} />
          </Form.Item>
          <Form.Item
            label="卖家备注"
            name="append"
            rules={[{ required: true, message: '请选择卖家备注' }]}
            initialValue={1}
            style={{ marginBottom: 4 }}
          >
            <Radio.Group>
              <Radio value={1}>追加</Radio>
              <Radio value={0}>覆盖</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            label=""
            name="remark"
            rules={[{ required: true, message: '请输入备注内容' }]}
          >
            <Input.TextArea maxLength={100} placeholder="请输入备注内容" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
