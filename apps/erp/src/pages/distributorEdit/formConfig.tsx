import type { FormItemConfigDTO } from '@slt/base-ui';

export const genDistributionInfoConfigs = (
  distributorTenantName?: string,
): FormItemConfigDTO[] => [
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
    colProps: {
      span: 8,
    },
  },
  // {
  //   key: 'lastProxyDelivery',
  //   type: distributorTenantName ? 'switch' : 'plainText',
  //   formItemProps: {
  //     label: '极速代发',
  //     name: distributorTenantName
  //       ? 'lastProxyDelivery'
  //       : 'lastProxyDeliveryDesc',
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
  {
    key: 'distributorTenantContact',
    type: 'plainText',
    formItemProps: {
      label: '分销联系人',
      name: 'distributorTenantContact',
    },
  },
  {
    key: 'distributorTenantMobile',
    type: 'plainText',
    formItemProps: {
      label: '分销联系电话',
      name: 'distributorTenantMobile',
    },
  },
  {
    key: 'distributorTenantApplyInfo',
    type: 'plainText',
    formItemProps: {
      label: '申请信息',
      name: 'distributorTenantApplyInfo',
    },
  },
];
