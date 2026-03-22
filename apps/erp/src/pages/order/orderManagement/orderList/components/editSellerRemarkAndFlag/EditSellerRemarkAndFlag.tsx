import { useCallback, useState } from 'react';
import {
  Alert,
  Flex,
  Form,
  Input,
  Modal,
  Radio,
  Typography,
  msgSuccess,
} from '@slt/base-ui';
import {
  omsSaleOrderFlagModifyAsync,
  type OmsSaleOrderFlagModifyParams,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { useOrderContext } from '../../../context/PageContext';
import { FlagRadioGroup } from '@/components/biz';
import { flagColorOptions } from '../../../constants';
import { ASYNC_API_SUCCESS_TIPS } from '@slt/utils';

/**批量修改卖家备注&旗帜 */
export const EditSellerRemarkAndFlag = () => {
  const [visible, setVisible] = useState(false);

  const [form] = Form.useForm<{
    sellerFlag?: number;
    append: number;
    remark?: string;
  }>();

  const append = Form.useWatch('append', form);

  const { getCheckedRows, onReload } = useOrderContext();

  const { mutate: editOrderFlagOrRemarkAsync, isMutating } = useMutation(
    omsSaleOrderFlagModifyAsync,
  );

  const showModal = useCallback(() => {
    const selected = getCheckedRows();
    if (selected?.selectedRowKeys) {
      setVisible(true);
    }
  }, [getCheckedRows]);

  const handleCancel = useCallback(() => {
    form.resetFields();
    setVisible(false);
  }, [form]);

  const handleSubmit = useCallback(
    async (params: OmsSaleOrderFlagModifyParams) => {
      const res = await editOrderFlagOrRemarkAsync(params);
      if (res.success) {
        handleCancel();
        msgSuccess(ASYNC_API_SUCCESS_TIPS);
        onReload();
      }
    },
    [editOrderFlagOrRemarkAsync, handleCancel, onReload],
  );

  const handleOk = useCallback(async () => {
    const values = await form.validateFields();
    const { append, remark = '', ...rest } = values;
    const selected = getCheckedRows();
    if (selected?.selectedRowKeys?.length) {
      const params = {
        ...rest,
        append: Boolean(append),
        remark,
        ids: selected?.selectedRowKeys,
      };

      if (!append && !remark) {
        Modal.confirm({
          title: '提示',
          content:
            '您选择覆盖备注并且未输入备注内容，将会清空订单已有卖家备注，是否确认清空？',
          onOk: () => {
            void handleSubmit(params);
          },
        });
      } else {
        void handleSubmit(params);
      }
    }
  }, [form, getCheckedRows, handleSubmit]);

  return (
    <>
      <Typography.Link onClick={showModal} authId="766">
        修改卖家备注/旗帜
      </Typography.Link>
      <Modal
        type="edit"
        size="s"
        title="修改卖家备注/旗帜"
        open={visible}
        confirmLoading={isMutating}
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <Alert
          message={
            <Flex>后五种旗帜只有淘宝/天猫平台支持，其他平台选中无效</Flex>
          }
          type="warning"
          showIcon
          className="mb-xs"
        />
        <Form
          enableUnsavedWarning={false}
          name="editSystemRemark"
          form={form}
          colon
        >
          <Form.Item label="旗帜" name="sellerFlag">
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
            rules={[{ required: !!append, message: '请输入备注内容' }]}
          >
            <Input.TextArea maxLength={300} placeholder="请输入备注内容" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
