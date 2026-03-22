import type { TableColumnType } from '@slt/base-ui';
import type { DistributorMerchantListDTO } from '@slt/services';
import type { QueryFormListItem } from '@slt/biz-ui';

export const tableColumns: Array<TableColumnType<DistributorMerchantListDTO>> =
  [
    {
      title: '客户名称',
      key: 'merchantCustomName',
      width: 'middleTime',
      render: (_, record) => {
        return record.merchantBaseInfo?.merchantCustomName ?? '-';
      },
    },
    {
      title: '客户编码',
      key: 'merchantNo',
      width: 'middleTime',
      render: (_, record) => {
        return record.merchantBaseInfo?.merchantNo ?? '-';
      },
    },
    {
      title: '业务用途',
      key: 'businessPurposeDesc',
      width: 'remark',
      render: (_, record) => {
        return record.cooperationDetailList
          ?.map((item) => item.businessPurposeDesc)
          .join(',');
      },
    },
    {
      title: '合作状态',
      key: 'cooperateStatusDesc',
      dataIndex: 'cooperateStatusDesc',
      width: 'common',
    },
    {
      title: '关联线上账号',
      key: 'distributorTenantName',
      width: 'middleTime',
    },
    {
      title: '折扣等级',
      key: 'distributorLevel',
      width: 'common',
      render: (_, record) => {
        const distributorLevel = record.merchantBaseInfo.distributorLevel;
        return distributorLevel ? `${distributorLevel}级客户` : null;
      },
    },
  ];

export const searchColumns: Array<QueryFormListItem> = [
  {
    type: 'input',
    formItemProps: {
      name: 'quickQuery',
    },
    fieldProps: {
      placeholder: '请输入客户编码/名称/线上账号查询',
    },
  },
];
