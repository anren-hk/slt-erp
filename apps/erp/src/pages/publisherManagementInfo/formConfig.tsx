import type { FormItemConfigDTO, NewFormInstance } from '@slt/base-ui';
import { mobileRegexp } from '@slt/base-utils';
import { getPinyinInitials } from '@slt/utils';
import { AreaCompact } from '@slt/biz-ui';

import {
  bossBookPublisherSelectInput,
  type PublisherInfoVo,
} from '@slt/services';

export const basicInfoConfig = (
  form: NewFormInstance<PublisherInfoVo>,
  publisherInfo: boolean,
) => {
  return [
    {
      type: 'apiSelect',
      fieldProps: {
        labelInValue: true,
        disabled: !publisherInfo,
        fieldNames: { label: 'key', value: 'value' },
        request: bossBookPublisherSelectInput,
        onChange: (value: { label: string; value: string }) => {
          const { label } = value;
          if (label) {
            form.setFieldValue(
              ['baseInfo', 'spellCode'],
              getPinyinInitials(label),
            );
          }
        },
      },
      formItemProps: {
        label: '出版社名称',
        name: ['baseInfo', 'publisherInfo'],
        rules: [{ required: true, message: '请选择出版社名称' }],
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '出版社编码',
        name: ['baseInfo', 'merchantNo'],
        rules: [{ required: true, message: '请输入出版社编码' }],
      },
      fieldProps: {
        maxLength: 50,
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '简称',
        name: ['baseInfo', 'merchantShortName'],
      },
      fieldProps: {
        maxLength: 50,
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '拼音码',
        name: ['baseInfo', 'spellCode'],
      },
      fieldProps: {
        maxLength: 255,
      },
    },

    {
      type: 'textarea',
      formItemProps: {
        label: '备注',
        name: ['baseInfo', 'remark'],
      },
      fieldProps: {
        maxLength: 255,
      },
      colProps: {
        span: 12,
      },
    },
  ];
};

export const contactInfoConfigs: FormItemConfigDTO[] = [
  {
    type: 'input',
    fieldProps: {
      maxLength: 20,
    },
    formItemProps: {
      label: '联系人',
      name: ['contactInfo', 'contactName'],
    },
  },
  {
    type: 'input',
    formItemProps: {
      label: '联系方式',
      name: ['contactInfo', 'mobile'],
      rules: [
        {
          pattern: mobileRegexp,
          message: '手机号格式不正确',
        },
      ],
    },
  },
  {
    formItemProps: {
      label: '联系地址',
      name: ['contactInfo', 'addressInfo'],
    },
    renderFormItem: () => (
      <AreaCompact
        addressName={['contactInfo', 'addressInfo']}
        detailName={['contactInfo', 'detailAddress']}
        addressCascaderProps={{
          placeholder: '请选择联系地址',
        }}
      />
    ),
    colProps: {
      span: 12,
    },
  },
];

export const accountConfigInfo: FormItemConfigDTO[] = [
  {
    type: 'input',
    formItemProps: {
      label: '账户名称',
      name: ['accountInfo', 'accountName'],
    },
    fieldProps: {
      maxLength: 20,
    },
  },
  {
    type: 'input',
    formItemProps: {
      label: '银行账号',
      name: ['accountInfo', 'bankAccount'],
    },
    fieldProps: {
      maxLength: 20,
    },
  },
  {
    type: 'input',
    formItemProps: {
      label: '开户银行',
      name: ['accountInfo', 'openingBank'],
    },
    fieldProps: {
      maxLength: 50,
    },
  },

  {
    type: 'input',
    formItemProps: {
      label: '开户行号',
      name: ['accountInfo', 'openingBankNo'],
    },
    fieldProps: {
      maxLength: 20,
    },
  },
];
