import { LogisticsCompanySelect } from '@/components/biz';
import { Form, Modal, msgSuccess, Radio, Typography } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  omsOrderModifyLogistics,
  tmsUserLogisticsSelectList,
} from '@slt/services';
import { useState } from 'react';
import { useOrderContext } from '../../context/PageContext';

/**批量修改物流公司 */
export const EditExpress = () => {
  const [visible, setVisible] = useState(false);
  const [selectedNum, setSelectedNum] = useState(0);

  const [form] = Form.useForm<any>();

  const { queryParams, getCheckedRows, onReload } = useOrderContext();

  const { mutate: changeLogistics, isMutating } = useMutation(
    omsOrderModifyLogistics,
  );

  const modifyType = Form.useWatch('modifyType', form);

  const showModal = () => {
    const selected = getCheckedRows();
    if (selected?.selectedRowKeys) {
      setVisible(true);
      setSelectedNum(selected?.selectedRowKeys?.length);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setVisible(false);
    setSelectedNum(0);
  };

  const handleOk = () => {
    form.validateFields().then(async (values) => {
      const { orderRangeType, ...rest } = values;
      const selected = getCheckedRows();
      const params = {
        ...rest,
        orderRangeType,
        saleOrderIdList: selected?.selectedRowKeys,
        pageQuery: orderRangeType === '2' ? queryParams : undefined,
      };
      const res = await changeLogistics(params);
      if (res.success) {
        msgSuccess('修改成功');
        handleCancel();
        onReload();
      }
    });
  };

  return (
    <>
      <Typography.Link onClick={showModal}>修改物流</Typography.Link>
      <Modal
        type="edit"
        size="s"
        title="修改快递"
        open={visible}
        confirmLoading={isMutating}
        destroyOnClose
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <Form name="editExpress" form={form}>
          <Form.Item
            label="订单范围"
            name="orderRangeType"
            rules={[{ required: true, message: '请选择订单范围' }]}
            initialValue="1"
          >
            <Radio.Group>
              <Radio value="1">
                选中的订单（
                <span className="text-error">{selectedNum}</span>）
              </Radio>
              <Radio value="2">符合当前查询条件的订单</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            label="操作类型"
            name="modifyType"
            rules={[{ required: true, message: '请选择操作类型' }]}
            initialValue="1"
          >
            <Radio.Group>
              <Radio value="1">
                按照<Typography.Link>智能快递策略</Typography.Link>重算快递
              </Radio>
              <Radio value="2">手动选择指定快递公司</Radio>
            </Radio.Group>
          </Form.Item>
          {modifyType === '2' ? (
            <Form.Item
              label="快递公司"
              name="logisticsId"
              rules={[{ required: true, message: '请选择快递公司' }]}
            >
              <LogisticsCompanySelect
                placeholder="请选择"
                request={tmsUserLogisticsSelectList}
              />
            </Form.Item>
          ) : null}
        </Form>
      </Modal>
    </>
  );
};
