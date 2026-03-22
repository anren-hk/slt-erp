import {
  ConfigForm,
  Form,
  Modal,
  msgSuccess,
  type FormItemConfigDTO,
  type IOption,
} from '@slt/base-ui';
import { net } from '@slt/net';
import { useMutation } from '@slt/net-query';
import {
  basicBillNoGeneratorGen,
  basicDistributorMerchantSelectInput,
  financeCreditChangeBillCreateOrder,
  type FinanceCreditChangeBillCreateOrderParams,
} from '@slt/services';
import { BillBusinessType, BillTypeEnum, maxInputDecimal } from '@slt/utils';
import { useCallback, useEffect, useMemo } from 'react';

type Props = {
  open: boolean;
  initialCustomer?: IOption;
  onCancel: () => void;
  onOk?: () => void;
};

const businessTypeOptions = [
  { label: '充值信用额度', value: BillBusinessType.信用额度充值 },
  { label: '削减信用额度', value: BillBusinessType.信用额度削减 },
];

/**
 * @name 充值/削减信用额度
 */
export const UpdateLineOfCreditModal = (props: Props) => {
  const { open, initialCustomer, onCancel, onOk } = props;
  const [form] = Form.useForm<FinanceCreditChangeBillCreateOrderParams>();
  const businessType = Form.useWatch('businessType', form);

  const { mutate: runAsync, isMutating } = useMutation(
    financeCreditChangeBillCreateOrder,
  );

  const handleFinish = useCallback(
    async (values: FinanceCreditChangeBillCreateOrderParams) => {
      const res = await runAsync({
        ...values,
        billType: BillTypeEnum['信用额度变更单'],
      });
      if (res.success && res.data) {
        msgSuccess('操作成功');
        onOk?.();
      }
    },
    [runAsync, onOk],
  );

  const handleGetRechargeBillNo = useCallback(
    async (type: BillBusinessType) => {
      const res = await net.fetch(basicBillNoGeneratorGen(type));
      const { success, data } = res;
      if (success && data) {
        const { billNo } = data;
        form.setFieldsValue({ billNo });
      }
    },
    [form],
  );

  const configList = useMemo(
    () =>
      [
        {
          key: 'businessType',
          type: 'radio',
          formItemProps: {
            label: ' ',
            name: 'businessType',
            initialValue: BillBusinessType.信用额度充值,
          },
          fieldProps: {
            options: businessTypeOptions,
          },
        },
        {
          key: 'customerId',
          type: 'clientSelect',
          formItemProps: {
            label: '客户名称',
            name: 'customerId',
            initialValue: initialCustomer?.value,
            rules: [{ required: true, message: '请选择' }],
          },
          fieldProps: {
            allowClear: false,
            params: { enable: true, controlCredit: true },
            request: basicDistributorMerchantSelectInput,
          },
        },
        {
          key: 'billNo',
          type: 'input',
          formItemProps: {
            label: '充值单编号',
            name: 'billNo',
            rules: [{ required: true, message: '此项必填' }],
          },
          fieldProps: {
            disabled: true,
          },
        },
        {
          key: 'amount',
          type: 'inputNumberPrice',
          formItemProps: {
            label: `${
              businessType === BillBusinessType.信用额度充值 ? '充值' : '削减'
            }金额`,
            name: 'amount',
            rules: [{ required: true, message: '请输入' }],
          },
          fieldProps: { min: 0, max: maxInputDecimal },
        },
        {
          key: 'remark',
          type: 'textarea',
          formItemProps: {
            label: '备注',
            name: 'remark',
          },
          fieldProps: { maxLength: 200 },
        },
      ] as FormItemConfigDTO[],
    [initialCustomer?.value, businessType],
  );

  useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [form, open]);

  useEffect(() => {
    if (open && businessType) {
      handleGetRechargeBillNo(businessType);
    }
  }, [open, businessType, handleGetRechargeBillNo]);

  return (
    <Modal
      title="充值/削减信用额度"
      type="edit"
      open={open}
      confirmLoading={isMutating}
      onOk={() => form.submit()}
      onCancel={onCancel}
    >
      <Form
        enableUnsavedWarning={false}
        form={form}
        labelCol={{ span: 4 }}
        onFinish={handleFinish}
      >
        <ConfigForm proportion={1} className="!m-0" list={configList} />
      </Form>
    </Modal>
  );
};
