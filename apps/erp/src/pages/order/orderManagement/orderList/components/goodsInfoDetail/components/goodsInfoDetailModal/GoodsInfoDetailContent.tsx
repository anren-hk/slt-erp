import { useCallback, useEffect, useRef, useState } from 'react';
import { Form, Spin, type EditableTableRef } from '@slt/base-ui';
import { OrderGoodsTable } from '@/pages/orderDetails/components/OrderGoodsTable';
import { useMutation } from '@slt/net-query';
import { omsOrderDetail } from '@slt/services';

type Props = {
  /**订单id */
  saleOrderId: string;
};

export const GoodsInfoDetailContent = (props: Props) => {
  const { saleOrderId } = props;

  const [orderData, setOrderData] = useState({});

  const editableTableRef = useRef<EditableTableRef>(null);
  const [form] = Form.useForm();

  const { mutate: getDetail, isMutating: loading } =
    useMutation(omsOrderDetail);

  const getOrderDetail = useCallback(async () => {
    if (saleOrderId) {
      form.resetFields();
      const res = await getDetail({ saleOrderId });
      if (res.success && res.data) {
        const { saleOrderDetailVoList } = res.data;
        setOrderData(res.data);
        form?.setFieldsValue({
          saleOrderDetailVoList,
        });
      }
    }
  }, [saleOrderId, form, getDetail]);

  useEffect(() => {
    void (saleOrderId && getOrderDetail());
  }, [getOrderDetail, saleOrderId]);

  return (
    <Spin spinning={loading}>
      <Form form={form} id="1758872651" enableUnsavedWarning={false}>
        <Form.Item label="" name="saleOrderDetailVoList">
          <OrderGoodsTable
            orderData={orderData}
            editableTableRef={editableTableRef}
          />
        </Form.Item>
      </Form>
    </Spin>
  );
};
