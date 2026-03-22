/***
 * @description: 确认收款
 * @lastModify: 2025/2/20 15:09
 */
import React, { useState } from 'react';
import {
  Flex,
  Alert,
  Form,
  Typography,
  Modal,
  Button,
  ConfigForm,
} from '@slt/base-ui';
import { useConfirmReturnMoney } from './useConfirmReturnMoney';
import type { Props } from './useConfirmReturnMoney';

const ConfirmReturnMoney: React.FC<Props> = (props: Props) => {
  const {
    getOrderAddOthersConfigs,
    form,
    submit,
    confirmReceiveMoneyCheck,
    onValuesChange,
    submitLoading,
  } = useConfirmReturnMoney(props);
  const [visible, setVisible] = useState(false);

  const handleInit = async () => {
    form.resetFields();
    await confirmReceiveMoneyCheck?.((v) => {
      setVisible(v);
    });
  };
  return (
    <Modal
      title="确认退款"
      type="edit"
      size="l"
      open={visible}
      trigger={<Button authId="2005">确认退款</Button>}
      onBeforeTrigger={() => handleInit as any}
      confirmLoading={submitLoading}
      onOk={() => {
        form.validateFields().then(async (res: any) => {
          submit(res, (v) => {
            setVisible(v);
          });
        });
      }}
      onCancel={() => setVisible(false)}
      onClose={() => setVisible(false)}
    >
      <Flex className="h-full" vertical gap={12}>
        <Alert
          type="info"
          message={
            <Typography.Paragraph>
              仅退款售后单确认退款后会自动生成已确认的费用单；退款退货、拒收退货售后单确认退款后会自动生成已确认负数收款单
              <Typography.Paragraph>
                付款金额默认自动获取售后金额合计，若所选单据业务类型含【代销】【供销】则分销商收款账户默认自动获取其默认账户，分销商收款金额为售后金额合计
              </Typography.Paragraph>
            </Typography.Paragraph>
          }
        />
        <Form
          onValuesChange={onValuesChange}
          labelCol={{
            xs: { span: 24 },
            sm: { span: 2 },
          }}
          form={form}
          enableUnsavedWarning={false}
        >
          <ConfigForm proportion={1} list={getOrderAddOthersConfigs() as any} />
        </Form>
      </Flex>
    </Modal>
  );
};

export default ConfirmReturnMoney;
