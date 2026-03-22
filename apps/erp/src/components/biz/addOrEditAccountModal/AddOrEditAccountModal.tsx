import { SettlementMethodSelect } from '@/components/biz';
import { Form, Input, Modal, Select } from '@slt/base-ui';
import type { AddOrEditAccountModalProps } from './AddOrEditAccountModal.types';
import { useAddOrEditAccountModal } from './useAddOrEditAccountModal';
import { financeSettleTypeConfigSelectInput } from '@slt/services';

export const AddOrEditAccountModal = (props: AddOrEditAccountModalProps) => {
  const {
    form,
    loading,
    open,
    isEdit,
    accountTypeOptions,
    cashAccountType,
    handleInit,
    handleCancel,
    handleFinish,
  } = useAddOrEditAccountModal(props);
  const settleAccountType = Form.useWatch('settleAccountType', form);

  return (
    <>
      <Modal
        title={`${isEdit ? '编辑' : '新增'}账户`}
        type="edit"
        open={open}
        confirmLoading={loading}
        onOk={() => form.submit()}
        onCancel={handleCancel}
        trigger={props.trigger(handleInit)}
      >
        <Form
          enableUnsavedWarning={false}
          autoFocusField={false}
          form={form}
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 18 }}
          mbSize="small"
          onFinish={handleFinish}
        >
          <Form.Item
            label="账户编码"
            name="settleAccountNo"
            rules={[
              {
                required: true,
                whitespace: true,
                message: '请输入账户编码',
              },
              {
                type: 'string',
                max: 20,
                message: '限制20字内',
              },
            ]}
          >
            <Input placeholder="请输入编码，20字内" />
          </Form.Item>
          <Form.Item
            label="账户名称"
            name="settleAccountName"
            rules={[
              {
                required: true,
                whitespace: true,
                message: '请输入账户名称',
              },
              {
                type: 'string',
                max: 50,
                message: '限制50字内',
              },
            ]}
          >
            <Input placeholder="请输入文字，50字内" />
          </Form.Item>
          <Form.Item
            label="账户类型"
            name="settleAccountType"
            initialValue={cashAccountType}
            rules={[
              {
                required: true,
                message: '请选择账户类型',
              },
            ]}
          >
            <Select
              placeholder="请选择账户类型"
              fieldNames={{ label: 'key', value: 'value' }}
              options={accountTypeOptions}
            />
          </Form.Item>
          <Form.Item label="结算方式" name="settleTypeConfig">
            <SettlementMethodSelect
              labelInValue
              placeholder="请选择结算方式"
              request={financeSettleTypeConfigSelectInput}
            />
          </Form.Item>
          {settleAccountType === cashAccountType ? null : (
            <>
              <Form.Item label="银行账户" name="bankNo">
                <Input placeholder="请输入" maxLength={20} />
              </Form.Item>
              <Form.Item label="开户名" name="bankAccountName">
                <Input placeholder="请输入" maxLength={20} />
              </Form.Item>
              <Form.Item label="开户行" name="bankName">
                <Input placeholder="请输入" maxLength={50} />
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>
    </>
  );
};
