import { useCallback, useState } from 'react';
import {
  Alert,
  Form,
  Modal,
  msgSuccess,
  Radio,
  Typography,
} from '@slt/base-ui';
import {
  CodesInputSelectModal,
  GoodsSkuDistributionType,
} from '@/components/biz';
import { useOrderContext } from '../../../context/PageContext';
import { useMutation } from '@slt/net-query';
import { omsSaleOrderBatchMarkVirtualDelivery } from '@slt/services';
import { batchOperationConfirm } from '@slt/biz-ui';

type FormValues = {
  orderRangeType: number;
  skuIdList: { key: string; code: string }[];
};

/**标记不发货 */
export const MarkNotDelivery = () => {
  const [visible, setVisible] = useState(false);
  const [selectedNum, setSelectedNum] = useState(0);

  const { mutate: batchMarkVirtualDelivery, isMutating } = useMutation(
    omsSaleOrderBatchMarkVirtualDelivery,
  );

  const [form] = Form.useForm<FormValues>();

  const { queryParams, tableRef, onReload } = useOrderContext();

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
    setVisible(false);
    setSelectedNum(0);
    form.resetFields();
  }, [form]);

  const handleOk = useCallback(() => {
    void form.validateFields().then(async (values) => {
      const { selectedRowKeys = [] } =
        tableRef?.current?.getSelectedRows() || {};
      const { orderRangeType, skuIdList } = values;
      const params = {
        skuIdList: skuIdList?.map((item) => item.key),
        saleOrderIdList: orderRangeType === 1 ? selectedRowKeys : undefined,
        query: orderRangeType === 2 ? queryParams : undefined,
      };
      const res = await batchMarkVirtualDelivery(params);
      if (res.success) {
        if (orderRangeType === 2) {
          msgSuccess('系统后台正在执行批量操作，请稍后再手工查询');
          onReload();
        } else {
          batchOperationConfirm({
            response: res,
            tableId: '1761702993',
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

        handleCancel();
      }
    });
  }, [
    batchMarkVirtualDelivery,
    form,
    handleCancel,
    onReload,
    queryParams,
    tableRef,
  ]);

  return (
    <>
      <Typography.Link authId="" onClick={showModal}>
        标记虚拟发货
      </Typography.Link>
      <Modal
        type="edit"
        size="m"
        title="标记虚拟发货"
        destroyOnClose
        open={visible}
        confirmLoading={isMutating}
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <>
          <Alert
            type="warning"
            message="商品标记虚拟发货后不会推送给供应商或云仓，订单发货后可正常回传物流至平台"
            className="mb-sm"
          />
          <Form
            enableUnsavedWarning={false}
            name="editSystemRemark"
            form={form}
          >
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
                <Radio value={2}>
                  符合当前查询条件的订单（仅限待审核和异常状态）
                </Radio>
              </Radio.Group>
            </Form.Item>
            <Form.Item
              label="指定商品标记虚拟发货"
              name="skuIdList"
              rules={[{ required: true, message: '请选择商品' }]}
            >
              <CodesInputSelectModal
                selectionType="checkbox"
                codeField="goodsSkuNo"
                codeKey="id"
                distributionTypes={[
                  GoodsSkuDistributionType.商品,
                  GoodsSkuDistributionType.分销,
                  GoodsSkuDistributionType.组合,
                ]}
                inputProps={{
                  placeholder: '请选择商品',
                }}
                disabled
              />
            </Form.Item>
          </Form>
        </>
      </Modal>
    </>
  );
};
