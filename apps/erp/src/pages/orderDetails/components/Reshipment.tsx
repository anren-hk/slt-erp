import {
  Button,
  Flex,
  Form,
  Modal,
  ConfigForm,
  GoodsImage,
  msgSuccess,
  msgError,
} from '@slt/base-ui';
import { memo } from 'react';
import {
  tmsUserLogisticsSearchInputMore,
  omsOrderReshipmentOrder,
} from '@slt/services';
import { useMutation } from '@slt/net-query';

type IProps = {
  authId?: string;
  saleOrderId?: string;
  shopLogoUrl?: string;
  shopName?: string;
  logisticsName?: string;
  logisticsNo?: string;
  reload?: () => void;
  type?: 'button' | 'text';
};

const Reshipment = memo((props: IProps) => {
  const { authId, shopLogoUrl, shopName, saleOrderId, reload } = props;

  const [form] = Form.useForm<{
    saleOrderId?: string;
    shopLogoUrl?: string;
    shopName?: string;
    logisticsName?: string;
    logisticsNo?: string;
    logisticsCompanyId?: string;
    newLogisticsNo?: string;
  }>();
  const { mutate: ReshipmentOrder, isMutating: ReshipmentOrderLoading } =
    useMutation(omsOrderReshipmentOrder);

  return (
    <Modal
      title="重新发货"
      trigger={<Button authId={authId}>重新发货</Button>}
      type="edit"
      size="s"
      bodyProps={{ style: { overflowX: 'hidden' } }}
      footer={(onCancel) => (
        <Flex gap={8} justify="end">
          <Button onClick={onCancel}>取消</Button>
          <Button
            type="primary"
            loading={ReshipmentOrderLoading}
            onClick={() => {
              void form.validateFields().then(async (values) => {
                const params = {
                  saleOrderId: saleOrderId || '',
                  userLogisticsId: values.logisticsCompanyId || '',
                  logisticsNo: values.newLogisticsNo || '',
                };
                const res = await ReshipmentOrder(params);
                if (res.data) {
                  msgSuccess(`重新发货成功`);
                  onCancel?.();
                  reload?.();
                } else {
                  msgError(res.message || '重新发货失败');
                  onCancel?.();
                }
              });
            }}
          >
            确定
          </Button>
        </Flex>
      )}
      onBeforeTrigger={() => {
        form.resetFields();
        return true;
      }}
    >
      <Form
        enableUnsavedWarning={false}
        autoFocusField={false}
        form={form}
        initialValues={{
          ...props,
        }}
      >
        <ConfigForm
          list={[
            {
              key: 'saleOrderId',
              type: 'plainText',
              formItemProps: {
                label: '内部订单号',
                name: 'saleOrderId',
              },
            },
            {
              key: 'shopName',
              formItemProps: {
                label: '店铺',
                name: 'shopName',
              },
              renderFormItem: () => {
                return (
                  <Flex gap={4}>
                    <GoodsImage size={20} src={shopLogoUrl || ''} />
                    <span className="text-description">{shopName || '-'}</span>
                  </Flex>
                );
              },
            },
            {
              key: 'logisticsName',
              type: 'plainText',
              formItemProps: {
                label: '原物流公司',
                name: 'logisticsName',
              },
            },
            {
              key: 'logisticsNo',
              type: 'plainText',
              formItemProps: {
                label: '原物流单号',
                name: 'logisticsNo',
              },
            },
            {
              key: 'logisticsCompanyId',
              type: 'logisticsCompanySelect',
              fieldProps: {
                placeholder: '请选择物流公司',
                allowClear: true,
                fieldNames: { label: 'label', value: 'value' },
                request: tmsUserLogisticsSearchInputMore,
                params: {
                  enable: true,
                },
              },
              colProps: {
                span: 24,
              },
              formItemProps: {
                label: '新物流公司',
                name: 'logisticsCompanyId',
                rules: [
                  {
                    required: true,
                    message: '请选择新物流公司',
                  },
                ],
              },
            },
            {
              key: 'newLogisticsNo',
              type: 'input',
              formItemProps: {
                label: '新物流单号',
                name: 'newLogisticsNo',
                rules: [
                  {
                    required: true,
                    message: '请输入新物流单号',
                  },
                ],
              },
              colProps: {
                span: 24,
              },
              fieldProps: {
                maxLength: 50,
              },
            },
          ]}
          isShowAll
          proportion={2}
        />
      </Form>
    </Modal>
  );
});

export default Reshipment;
