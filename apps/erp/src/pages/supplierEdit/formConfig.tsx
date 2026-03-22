import type { FormItemConfigDTO } from '@slt/base-ui';

export const distributionInfoConfigs: FormItemConfigDTO[] = [
  {
    key: 'cooperateStatusDesc',
    type: 'plainText',
    fieldProps: {
      type: 'tag',
    },
    formItemProps: {
      label: '分销合作状态',
      name: 'cooperateStatusDesc',
    },
  },
  // {
  //   key: 'lastProxyDeliveryDesc',
  //   type: 'plainText',
  //   formItemProps: {
  //     label: '极速代发',
  //     name: 'lastProxyDeliveryDesc',
  //   },
  // },
  {
    key: 'cooperationTime',
    type: 'plainText',
    formItemProps: {
      label: '合作时间',
      name: 'cooperationTime',
    },
  },
  {
    key: 'rejectModeDesc',
    type: 'plainText',
    formItemProps: {
      label: '拒绝方式',
      name: 'rejectModeDesc',
    },
  },
  {
    key: 'rejectReason',
    type: 'plainText',
    formItemProps: {
      label: '拒绝原因',
      name: 'rejectReason',
    },
  },
];
