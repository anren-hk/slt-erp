import {
  Alert,
  Button,
  Checkbox,
  Condition,
  Flex,
  Form,
  InputNumber,
  Modal,
  Switch,
  Typography,
} from '@slt/base-ui';
import {
  ChargeCommissionBizType,
  type ChargeCommissionSetModalProps,
} from './ChargeCommissionSetModal.types';
import { useChargeCommissionSetModal } from './useChargeCommissionSetModal';

const rateInputNumberProps = {
  step: 0.01,
  precision: 2,
  min: 0.01,
  max: 100,
};

export const ChargeCommissionSetModal = (
  props: ChargeCommissionSetModalProps,
) => {
  const {
    form,
    settingEnable,
    bizTypeList,
    saveLoading,
    modalRef,
    batchOperate,
    handleBeforeTrigger,
    handleOk,
    handleFinish,
    handleEchoSetDetail,
  } = useChargeCommissionSetModal(props);

  return (
    <Modal
      title="抽佣设置"
      type="edit"
      size="m"
      ref={modalRef}
      confirmLoading={saveLoading}
      onOk={handleOk}
      onBeforeTrigger={handleBeforeTrigger}
      trigger={
        batchOperate ? (
          <Button authId="2321" onClick={handleEchoSetDetail}>
            抽佣设置
          </Button>
        ) : (
          <Typography.Link authId="2321" onClick={handleEchoSetDetail}>
            抽佣设置
          </Typography.Link>
        )
      }
    >
      <Form
        enableUnsavedWarning={false}
        form={form}
        requiredMark={false}
        initialValues={batchOperate ? { settingEnable: true } : {}}
        onFinish={handleFinish}
      >
        <Form.Item
          label="开启抽佣设置"
          name="settingEnable"
          valuePropName="checked"
          style={{ marginBottom: 12 }}
        >
          <Switch />
        </Form.Item>
        <Condition visible={!!settingEnable}>
          <Condition visible={batchOperate}>
            <div className="mb-sm">
              <Typography.Text type="danger">
                注：批量修改采用的覆盖更新逻辑，会直接覆盖之前客户设置的抽佣规则，请谨慎修改
              </Typography.Text>
            </div>
          </Condition>
          <Alert
            type="info"
            message={
              <Flex vertical>
                <Typography.Text>
                  1、开启分销业务抽佣：作为分销商或中盘商角色，分销/代销订单进入书链通系统时，按当前设置的用户实付给供应商的采购金额（商品总价+运费成本）*分销业务抽佣扣点计算平台抽佣金额
                </Typography.Text>
                <Typography.Text>
                  2、开启供销业务抽佣：作为供应商或中盘商角色，供销/代销订单进入书链通系统时，按分销商实付给当前设置的用户的结算金额（商品总价+运费收入）*供销业务抽佣扣点计算平台抽佣金额
                </Typography.Text>
                <Typography.Text>
                  3、开启自营业务抽佣：自营/分销订单进入书链通系统时，按C端客户实付的销售金额（商品总价+运费收入）*自营业务抽佣扣点计算平台抽佣金额
                </Typography.Text>
              </Flex>
            }
          />
          <div className="mb-sm mt-lg">1、选择需要抽佣的业务</div>
          <Form.Item
            name="bizTypeList"
            rules={[{ required: true, message: '请选择需要抽佣的业务' }]}
          >
            <Checkbox.Group
              options={[
                {
                  label: '分销业务（分销/代销订单）',
                  value: ChargeCommissionBizType['分销'],
                },
                {
                  label: '供销业务（供销/代销订单）',
                  value: ChargeCommissionBizType['供销'],
                },
                {
                  label: '自营业务（普通/分销订单）',
                  value: ChargeCommissionBizType['自营'],
                },
              ]}
            />
          </Form.Item>
          <div className="mb-base">2、设置需要抽佣的业务扣点</div>
          <Form.Item
            label="分销业务扣点(%)"
            name="disPoints"
            rules={[
              {
                required: bizTypeList.includes(ChargeCommissionBizType['分销']),
                message: '请输入分销业务扣点',
              },
            ]}
          >
            <InputNumber
              {...rateInputNumberProps}
              placeholder="请输入抽佣扣点，范围0.01~100.00"
            />
          </Form.Item>
          <Form.Item
            label="供销业务扣点(%)"
            name="supplierPoints"
            rules={[
              {
                required: bizTypeList.includes(ChargeCommissionBizType['供销']),
                message: '请输入供销业务扣点',
              },
            ]}
          >
            <InputNumber
              {...rateInputNumberProps}
              placeholder="请输入抽佣扣点，范围0.01~100.00"
            />
          </Form.Item>
          <Form.Item
            label="自营业务扣点(%)"
            name="selfPoints"
            rules={[
              {
                required: bizTypeList.includes(ChargeCommissionBizType['自营']),
                message: '请输入自营业务扣点',
              },
            ]}
          >
            <InputNumber
              {...rateInputNumberProps}
              placeholder="请输入抽佣扣点，范围0.01~100.00"
            />
          </Form.Item>
        </Condition>
      </Form>
    </Modal>
  );
};
