import { Button, ConfigForm, Flex, Form, Partition } from '@slt/base-ui';
import { fundBankCardSelectInput } from '@slt/services';
import { useBankCardBind } from './useBankCardBind';
import { SubmitConfirmModal } from './components/submitConfirmModal/SubmitConfirmModal';
import { FinanceOperateResultModal } from '@/components/biz';

/** 银行卡绑定 */
const BankCardBind = () => {
  const {
    form,
    loading,
    confirmModalRef,
    resultModalRef,
    bankProvinces,
    provinceLoading,
    bankCities,
    queryCitiesLoading,
    subBankList,
    querySubBankLoading,
    handleValuesChange,
    handleClose,
    handleSubmit,
    handleConfirmSubmit,
  } = useBankCardBind();

  return (
    <>
      <Flex vertical className="h-full w-full overflow-hidden">
        <Partition title="企业账户绑定" className="flex-1 bg-white">
          <Form
            enableUnsavedWarning={false}
            labelCol={{ span: 6 }}
            form={form}
            onValuesChange={handleValuesChange}
          >
            <ConfigForm
              proportion={3}
              list={[
                {
                  type: 'apiSelect',
                  formItemProps: {
                    label: '开户银行',
                    name: 'mainBank',
                    rules: [{ required: true }],
                  },
                  fieldProps: {
                    placeholder: '请选择',
                    labelInValue: true,
                    allowClear: false,
                    request: fundBankCardSelectInput,
                  },
                },
                {
                  type: 'input',
                  formItemProps: {
                    label: '企业名称',
                    name: 'enterpriseName',
                  },
                  fieldProps: {
                    placeholder: '',
                    disabled: true,
                  },
                },
                {
                  type: 'input',
                  formItemProps: {
                    label: '银行账户',
                    name: 'bankAccountNo',
                    rules: [
                      {
                        required: true,
                        pattern: /^[0-9]*$/,
                        message: '请输入正确的银行账户',
                      },
                    ],
                  },
                  fieldProps: {
                    placeholder: '请输入',
                    maxLength: 28,
                  },
                },
                {
                  type: 'select',
                  formItemProps: {
                    label: '开户银行所在省',
                    name: 'province',
                    rules: [
                      { required: true, message: '请选择开户银行所在省' },
                    ],
                  },
                  fieldProps: {
                    placeholder: '请选择',
                    labelInValue: true,
                    loading: provinceLoading,
                    fieldNames: { label: 'key' },
                    options: bankProvinces,
                  },
                },
                {
                  type: 'select',
                  formItemProps: {
                    label: '开户银行所在市',
                    name: 'city',
                    rules: [
                      { required: true, message: '请选择开户银行所在市' },
                    ],
                  },
                  fieldProps: {
                    placeholder: '请选择',
                    labelInValue: true,
                    loading: queryCitiesLoading,
                    fieldNames: { label: 'key' },
                    options: bankCities,
                  },
                },
                {
                  type: 'select',
                  formItemProps: {
                    label: '开户银行支行名称',
                    name: 'subBank',
                    rules: [
                      { required: true, message: '请选择开户银行支行名称' },
                    ],
                  },
                  fieldProps: {
                    placeholder: '请选择',
                    labelInValue: true,
                    loading: querySubBankLoading,
                    fieldNames: { label: 'key' },
                    options: subBankList,
                  },
                },
              ]}
            />
          </Form>
        </Partition>

        <Flex
          className="w-full border-t border-solid border-fill bg-white px-base py-sm"
          justify="flex-end"
          gap={8}
        >
          <Button size="large" onClick={handleClose}>
            取消
          </Button>
          <Button
            size="large"
            type="primary"
            loading={loading}
            onClick={handleSubmit}
          >
            提交
          </Button>
        </Flex>
      </Flex>

      <SubmitConfirmModal
        ref={confirmModalRef}
        pageForm={form}
        onSubmitConfirm={handleConfirmSubmit}
      />

      <FinanceOperateResultModal
        ref={resultModalRef}
        title="绑定结果"
        firstTips={{ success: '绑卡成功' }}
        onClose={handleClose}
      />
    </>
  );
};

export default BankCardBind;
