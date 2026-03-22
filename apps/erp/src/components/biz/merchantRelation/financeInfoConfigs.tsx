import type { FormItemConfigDTO } from '@slt/base-ui';
import { mobileRegexp } from '@slt/base-utils';
import { AreaCompact } from '@slt/biz-ui';

export const getSupplierFinanceInfoConfigs = (): FormItemConfigDTO[] => {
  return [
    {
      key: 'taxNumber',
      type: 'input',
      fieldProps: {
        maxLength: 50,
      },
      formItemProps: {
        label: '税号',
        name: 'taxNumber',
      },
    },
    {
      key: 'openingBank',
      type: 'input',
      fieldProps: {
        maxLength: 50,
      },
      formItemProps: {
        label: '开户银行',
        name: 'openingBank',
      },
    },
    {
      key: 'bankAccount',
      type: 'input',
      fieldProps: {
        maxLength: 40,
      },
      formItemProps: {
        label: '银行账号',
        name: 'bankAccount',
      },
    },
    {
      key: 'financeMobile',
      type: 'input',
      formItemProps: {
        label: '电话',
        name: 'financeMobile',
        rules: [
          {
            pattern: mobileRegexp,
            message: '手机号格式不正确',
          },
        ],
      },
    },
    {
      key: 'bankAddress',
      formItemProps: { label: '开户地址' },
      colProps: { span: 12 },
      renderFormItem: () => (
        <AreaCompact addressName="bankAddress" detailName="bankDetailAddress" />
      ),
    },
  ];
};
