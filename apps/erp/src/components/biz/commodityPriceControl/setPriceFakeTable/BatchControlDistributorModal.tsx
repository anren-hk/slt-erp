import {
  Modal,
  Flex,
  Radio,
  FormOutlined,
  Form,
  Condition,
} from '@slt/base-ui';

import { ControlDistributorType } from '../setCommodityPriceModal/utils';
import { ClientSelect } from '../../appConfigForm/formComponents/ClientSelect';
import { enumToOptions } from '@slt/utils';
import { basicDistributorMerchantSelectInput } from '@slt/services';
import type { CommonRecord } from '@slt/base-utils';

type Props = {
  onConfirm: (value: CommonRecord) => void;
};

export const BatchControlDistributorModal = (props: Props) => {
  const { onConfirm } = props;

  const [batchControlDistributorForm] = Form.useForm<{
    controlDistributorType: ControlDistributorType;
    controlDistributorArr: string;
  }>();
  const controlDistributorType = Form.useWatch(
    'controlDistributorType',
    batchControlDistributorForm,
  );

  const handleConfirm = (cb?: () => void) => {
    batchControlDistributorForm.validateFields().then((values) => {
      onConfirm(values);
      cb?.();
    });
  };

  return (
    <Modal
      title="批量设置控价分销商"
      type="edit"
      trigger={
        <FormOutlined className="text-description hover:cursor-pointer hover:!text-primary" />
      }
      onBeforeTrigger={() => {
        batchControlDistributorForm.resetFields();
        return true;
      }}
      onOk={handleConfirm}
    >
      <Form
        form={batchControlDistributorForm}
        enableUnsavedWarning={false}
        initialValues={{
          controlDistributorType: ControlDistributorType.全部分销商,
        }}
      >
        <Flex vertical className="p-[16px]">
          <Form.Item name="controlDistributorType">
            <Radio.Group options={enumToOptions(ControlDistributorType)} />
          </Form.Item>
          <Condition
            visible={
              controlDistributorType !== ControlDistributorType.全部分销商
            }
          >
            <Form.Item
              name="controlDistributorArr"
              rules={[
                {
                  required: true,
                  message: '请选择分销商',
                },
              ]}
            >
              <ClientSelect
                request={basicDistributorMerchantSelectInput}
                params={{
                  enable: true,
                }}
                labelInValue
                className="w-full"
                size="small"
                allowClear
                mode="multiple"
              />
            </Form.Item>
          </Condition>
        </Flex>
      </Form>
    </Modal>
  );
};
