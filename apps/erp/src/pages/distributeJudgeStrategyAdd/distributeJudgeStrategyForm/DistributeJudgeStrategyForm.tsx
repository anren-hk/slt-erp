import {
  getStrategyBasicConfigs,
  getStrategyCommonConfigs,
  getStrategyShopConfig,
  OrderStrategyType,
  StrategyForm,
  type OrderStrategyFormValues,
  type StrategyFormCommonProps,
} from '@/components/biz';
import {
  ConfigForm,
  Form,
  Partition,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import { basicSupplierMerchantSelectInput } from '@slt/services';
import { useMemo } from 'react';

export const DistributeJudgeStrategyForm = (props: StrategyFormCommonProps) => {
  const { type, echoId } = props;
  const [form] = Form.useForm<OrderStrategyFormValues>();
  const isEdit = useMemo(() => type === 'edit', [type]);

  const baseInfoConfigs = useMemo(() => {
    const configs: FormItemConfigDTO[] = [
      ...getStrategyBasicConfigs(['validateTime']),
      {
        key: 'remark',
        type: 'input',
        fieldProps: {
          maxLength: 100,
          placeholder: '请输入',
        },
        formItemProps: {
          label: '备注',
          name: 'remark',
        },
      },
      {
        key: 'merchantId',
        type: 'supplierSelect',
        fieldProps: {
          placeholder: '请选择',
          params: {
            enable: true,
            cooperationStatus: 4, // 已合作的供应商
          },
          request: basicSupplierMerchantSelectInput,
        },
        formItemProps: {
          label: '指定供应商',
          name: 'merchantId',
          rules: [{ required: true, message: '请选择' }],
        },
      },
      {
        key: 'enable',
        type: 'switch',
        colProps: { span: 17 },
        formItemProps: {
          label: '启用状态',
          name: 'enable',
          initialValue: true,
          valuePropName: 'checked',
        },
      },
    ];
    return configs;
  }, []);

  const conditionConfigs = useMemo(() => {
    const configs: FormItemConfigDTO[] = [
      ...getStrategyShopConfig('限定店铺'),
      ...getStrategyCommonConfigs(),
    ];
    return configs;
  }, []);

  return (
    <StrategyForm
      formId="distributeJudgeStrategyAddForm"
      form={form}
      isEdit={isEdit}
      echoId={echoId}
      strategyType={OrderStrategyType['分销判断策略']}
      formProps={{ labelWidth: 80 }}
    >
      <Partition title="策略基本信息">
        <ConfigForm proportion={3} list={baseInfoConfigs} />
      </Partition>
      <Partition title="策略条件" className="mt-xs flex-1">
        <ConfigForm proportion={3} list={conditionConfigs} />
      </Partition>
    </StrategyForm>
  );
};
