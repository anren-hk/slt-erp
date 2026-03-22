import type { FormItemConfigDTO } from '@slt/base-ui';
import {
  iacTenantQuerNnamePrinting,
  bossBookPublisherSelectInput,
} from '@slt/services';

export const formConfig: FormItemConfigDTO[] = [
  {
    type: 'apiSelect',
    fieldProps: {
      fieldNames: { label: 'key', value: 'value' },
      request: iacTenantQuerNnamePrinting,
      allowClear: true,
    },
    formItemProps: {
      label: '选择印刷厂',
      name: 'printingHouseTenantId',
      rules: [{ required: true, message: '请选择印刷厂' }],
    },
  },
];
