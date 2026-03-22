import { WarehouseSelect } from '@/components/biz';
import { Form, Modal, msgSuccess, Radio, Typography } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  basicWarehouseSelectInput,
  omsOrderModifyWarehouse,
} from '@slt/services';
import { useState } from 'react';
import { useOrderContext } from '../../context/PageContext';

/**批量修改仓库 */
export const EditWarehouse = () => {
  const [visible, setVisible] = useState(false);
  const [selectedNum, setSelectedNum] = useState(0);

  const [form] = Form.useForm<any>();

  const { queryParams, getCheckedRows, onReload } = useOrderContext();

  const { mutate: changeWarehouse, isMutating } = useMutation(
    omsOrderModifyWarehouse,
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
      const res = await changeWarehouse(params);
      if (res.success) {
        msgSuccess('修改成功');
        handleCancel();
        onReload();
      }
    });
  };

  return (
    <>
      <Typography.Link onClick={showModal}>修改仓库</Typography.Link>
      <Modal
        type="edit"
        size="s"
        title="修改仓库"
        open={visible}
        confirmLoading={isMutating}
        destroyOnClose
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <Form name="editWarehouse" form={form}>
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
                按照<Typography.Link>智能分仓策略</Typography.Link>重算仓库
              </Radio>
              <Radio value="2">手动选择指定仓库</Radio>
            </Radio.Group>
          </Form.Item>
          {modifyType === '2' ? (
            <Form.Item
              label="仓库"
              name="warehouseId"
              rules={[{ required: true, message: '请选择仓库' }]}
            >
              <WarehouseSelect
                placeholder="请选择"
                request={basicWarehouseSelectInput}
                params={{ enable: true }}
              />
            </Form.Item>
          ) : null}
        </Form>
      </Modal>
    </>
  );
};
