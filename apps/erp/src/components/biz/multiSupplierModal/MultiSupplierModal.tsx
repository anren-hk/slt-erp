import { Flex, Form, Modal, Typography } from '@slt/base-ui';
import type { SkuMultiSupplierInfo } from './type';
import {
  ViewMultiSupplierTable,
  type ViewSkuMultiSupplierInfo,
} from './ViewMultiSupplierTable';
import { EditMultiSupplierTable } from './EditMultiSupplierTable';

interface BaseProps {
  trigger: JSX.Element;
  skuCode?: string;
  skuName?: string;
}

type Props =
  | ({
      type: 'view';
      list: ViewSkuMultiSupplierInfo[];
    } & BaseProps)
  | ({
      type: 'edit';
      list: SkuMultiSupplierInfo[];
      onChange: (value: SkuMultiSupplierInfo[]) => void;
    } & BaseProps);

export const MultiSupplierModal = (props: Props) => {
  const { type, skuCode, skuName, trigger } = props;

  const [form] = Form.useForm<{
    list: SkuMultiSupplierInfo[];
  }>();

  const handleBeforeTrigger = () => {
    if (type === 'edit') {
      form.setFieldsValue({
        list: props.list,
      });
    }

    return true;
  };

  const handleOk = async (cb: () => void) => {
    if (type === 'view') {
      cb();
    } else {
      try {
        const values = await form.validateFields();

        props.onChange(values.list);
        cb();
      } catch (error) {
        console.error(error);
      }
    }
  };

  return (
    <Modal
      type={type}
      size="xl"
      title="商品多供应商"
      trigger={trigger}
      footer={type === 'view' ? false : undefined}
      destroyOnClose
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
    >
      <Flex vertical gap={8}>
        <Typography.Text>
          商品：{skuCode ? `【${skuCode}】` : ''}
          {skuName}
        </Typography.Text>
        {type === 'view' ? (
          <ViewMultiSupplierTable list={props.list} />
        ) : (
          <Form form={form} enableUnsavedWarning={false}>
            <EditMultiSupplierTable />
          </Form>
        )}
      </Flex>
    </Modal>
  );
};
