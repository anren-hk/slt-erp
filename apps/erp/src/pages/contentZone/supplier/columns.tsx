import type { FormItemConfigDTO } from '@slt/base-ui';
import { AddressCascader } from '@slt/biz-ui';

export const queryFormList: Array<FormItemConfigDTO> = [
  {
    type: 'select',
    formItemProps: {
      label: '收藏状态',
      name: 'favorite',
    },
    fieldProps: {
      options: [
        { label: '已收藏', value: 1 },
        { label: '未收藏', value: 0 },
      ],
      allowClear: true,
    },
  },
  {
    formItemProps: {
      label: '发货地',
      name: 'deliveryCityAddressIdList',
    },
    renderFormItem: () => {
      return <AddressCascader maxLevel={2} changeOnSelect />;
    },
  },
  {
    type: 'input',
    formItemProps: {
      label: '供应商名称',
      name: 'companyName',
    },
    fieldProps: {
      allowClear: true,
    },
  },
];
