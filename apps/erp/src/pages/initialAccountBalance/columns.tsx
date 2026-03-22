import { routerMap } from '@/router/routerMap';
import { TableOperationGroup, Tag, type TableColumnType } from '@slt/base-ui';
import { enumTransformArray } from '@slt/base-utils';
import { OperationLogModal, type QueryFormListItem } from '@slt/biz-ui';
import {
  financeSettleTypeConfigSelectInput,
  SettleAccountTypeEnum,
  type OpeningAccountVO,
} from '@slt/services';
import { SystemLogType } from '@slt/utils';
import { EditBalanceModal } from './EditBalanceModal';

export const getTableColumns = (p: {
  reload: () => Promise<void>;
}): Array<TableColumnType<OpeningAccountVO>> => {
  const { reload } = p;

  return [
    { title: '账户编码', key: 'settleAccountNo', width: 'middleTime' },
    { title: '账户名称', key: 'settleAccountName', width: 'middleTime' },
    { title: '账户类型', key: 'settleAccountTypeName', width: 'middleTime' },
    { title: '结算方式', key: 'settleTypeConfigName', width: 'remark' },
    { title: '银行账号', key: 'bankNo', width: 'middleTime' },
    { title: '开户名', key: 'bankAccountName', width: 'middleTime' },
    { title: '开户行', key: 'bankName', width: 'middleTime' },
    { title: '期初余额', key: 'openingAccount', width: 'common' },
    {
      title: '账户状态',
      key: 'enable',
      width: 'common',
      render: (enable) => {
        return (
          <Tag color={enable ? 'blue' : 'red'}>{enable ? '启用' : '停用'}</Tag>
        );
      },
    },
    {
      title: '操作',
      key: 'opts',
      width: 'time',
      fixed: 'right',
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: <EditBalanceModal record={record} reload={reload} />,
                key: '修改期初余额',
                show: true,
                authId: '971',
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.initialAccountBalance.name}
                    searchSource={SystemLogType.ERP}
                    tableId="1742181367"
                    id={record.id}
                  />
                ),
                key: 'log',
                show: true,
              },
            ]}
          />
        );
      },
    },
  ];
};

export const searchColumns: Array<QueryFormListItem> = [
  {
    type: 'input',
    formItemProps: { name: 'settleAccountNo', label: '账户编码' },
  },
  {
    type: 'input',
    formItemProps: { name: 'settleAccountName', label: '账户名称' },
  },
  {
    type: 'select',
    formItemProps: { name: 'enable', label: '账户状态' },
    fieldProps: {
      options: [
        { label: '启用', value: true },
        { label: '停用', value: false },
      ],
    },
  },
  {
    type: 'settlementMethodSelect',
    formItemProps: { name: 'settleTypeConfigId', label: '结算方式' },
    fieldProps: {
      request: financeSettleTypeConfigSelectInput,
    },
  },
  {
    type: 'select',
    formItemProps: { name: 'settleAccountType', label: '账户类型' },
    fieldProps: {
      options: enumTransformArray(SettleAccountTypeEnum),
    },
  },
];
