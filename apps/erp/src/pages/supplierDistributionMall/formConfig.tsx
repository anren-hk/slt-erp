import { type FormItemConfigDTO } from '@slt/base-ui';

import { basicSupplierMerchantSelect } from '@slt/services';

export const cooperationInviteConfigs: FormItemConfigDTO[] = [
  {
    key: 'merchantCustomName',
    type: 'apiSelect',
    fieldProps: {
      fieldNames: { label: 'key', value: 'extra' },
      request: basicSupplierMerchantSelect,
      params: {
        supplierTenantIdIsNull: true,
        enable: true,
      },
      labelInValue: true,
    },
    formItemProps: {
      label: '关联供应商',
      name: 'merchantCustomName',
    },
  },
];
