import type { FormItemConfigDTO } from '@slt/base-ui';
import { mobileRegexp } from '@slt/base-utils';
import { AreaCompact } from '@slt/biz-ui';

export const contactInfoConfigs: FormItemConfigDTO[] = [
  {
    key: 'contactName',
    type: 'input',
    fieldProps: {
      maxLength: 20,
    },
    formItemProps: {
      label: '联系人',
      name: 'contactName',
    },
  },
  {
    key: 'mobile',
    type: 'input',
    formItemProps: {
      label: '手机号',
      name: 'mobile',
      rules: [
        {
          pattern: mobileRegexp,
          message: '手机号格式不正确',
        },
      ],
    },
  },
  {
    key: 'address',
    formItemProps: {
      label: '联系地址',
      name: 'address',
    },
    renderFormItem: () => <AreaCompact />,
    colProps: {
      span: 12,
    },
  },
];
