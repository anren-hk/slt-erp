import { type FormItemConfigDTO, Table } from '@slt/base-ui';

export const getOrderInvoiceInfoConfig = (): FormItemConfigDTO[] => {
  return [
    {
      key: 'invoicing',
      type: 'switch',
      colProps: {
        span: 24,
      },
      formItemProps: {
        label: '开发票',
        name: 'invoicing',
      },
    },
    {
      key: 'invoiceType',
      type: 'select',
      formItemProps: {
        label: '发票类型',
        name: 'invoiceType',
      },
      itemUpdateConfig: {
        shouldUpdateKey: 'invoicing',
        showCondition: [
          {
            fieldKey: 'invoicing',
            fieldValue: [true],
          },
        ],
      },
    },
    {
      key: 'invoiceTitle',
      type: 'input',
      formItemProps: {
        label: '发票抬头',
        name: 'invoiceTitle',
      },
      itemUpdateConfig: {
        shouldUpdateKey: 'invoicing',
        showCondition: [
          {
            fieldKey: 'invoicing',
            fieldValue: [true],
          },
        ],
      },
    },
    {
      key: 'invoiceAmount',
      type: 'inputNumberPrice',
      formItemProps: {
        label: '发票金额',
        name: 'invoiceAmount',
      },
      itemUpdateConfig: {
        shouldUpdateKey: 'invoicing',
        showCondition: [
          {
            fieldKey: 'invoicing',
            fieldValue: [true],
          },
        ],
      },
    },
    {
      key: 'invoiceTaxNo',
      type: 'input',
      formItemProps: {
        label: '发票税号',
        name: 'invoiceTaxNo',
      },
      itemUpdateConfig: {
        shouldUpdateKey: 'invoicing',
        showCondition: [
          {
            fieldKey: 'invoicing',
            fieldValue: [true],
          },
        ],
      },
    },
    {
      key: 'invoiceBank',
      type: 'input',
      formItemProps: {
        label: '开户银行',
        name: 'invoiceBank',
      },
      itemUpdateConfig: {
        shouldUpdateKey: 'invoicing',
        showCondition: [
          {
            fieldKey: 'invoicing',
            fieldValue: [true],
          },
        ],
      },
    },
    {
      key: 'invoiceAccount',
      type: 'input',
      formItemProps: {
        label: '银行账号',
        name: 'invoiceAccount',
      },
      itemUpdateConfig: {
        shouldUpdateKey: 'invoicing',
        showCondition: [
          {
            fieldKey: 'invoicing',
            fieldValue: [true],
          },
        ],
      },
    },
    {
      key: 'invoiceAddress',
      type: 'input',
      formItemProps: {
        label: '注册地址',
        name: 'invoiceAddress',
      },
      itemUpdateConfig: {
        shouldUpdateKey: 'invoicing',
        showCondition: [
          {
            fieldKey: 'invoicing',
            fieldValue: [true],
          },
        ],
      },
    },
    {
      key: 'invoicePhone',
      type: 'input',
      formItemProps: {
        label: '联系电话',
        name: 'invoicePhone',
      },
      itemUpdateConfig: {
        shouldUpdateKey: 'invoicing',
        showCondition: [
          {
            fieldKey: 'invoicing',
            fieldValue: [true],
          },
        ],
      },
    },
  ];
};
