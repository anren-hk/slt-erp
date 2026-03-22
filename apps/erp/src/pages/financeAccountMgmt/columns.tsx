import { AddOrEditAccountModal } from '@/components/biz';
import { routerMap } from '@/router/routerMap';
import type { TableColumnType } from '@slt/base-ui';
import {
  ColumnWidth,
  Flex,
  SysTooltip,
  Switch,
  TableOperationGroup,
  Typography,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { OperationLogModal, type QueryFormListItem } from '@slt/biz-ui';
import type {
  FinanceSettleAccountDTO,
  FinanceSettleOptionDTO,
} from '@slt/services';
import { SystemLogType } from '@slt/utils';

export const getColumns = ({
  accountTypeOptions,
  reload,
  onDelete,
  openTab,
  handleSetDefaultAccount,
}: {
  accountTypeOptions?: FinanceSettleOptionDTO[];
  reload: () => void;
  onDelete: (record: FinanceSettleAccountDTO) => void;
  openTab: (route: string, params?: Record<string, any>) => void;
  handleSetDefaultAccount: (id: string) => void;
}): Array<TableColumnType<CommonRecord>> => {
  return [
    { title: '账户编码', key: 'settleAccountNo' },
    { title: '账户名称', key: 'settleAccountName' },
    { title: '账户类型', key: 'settleAccountTypeName' },
    { title: '结算方式', key: 'settleTypeConfigName' },
    {
      title: '当前余额',
      key: 'balance',
      render: (balance) => balance ?? '0.00',
    },
    {
      title: '状态',
      key: 'enable',
      render: (enable) => {
        return enable ? '启用' : '停用';
      },
    },
    { title: '银行账号', key: 'bankNo' },
    { title: '开户名', key: 'bankAccountName' },
    { title: '开户行', key: 'bankName' },
    {
      title: '默认账户',
      key: 'defaultAccount',
      titleRender: (title: string) => {
        return (
          <Flex align="center" gap={4}>
            {title}
            <SysTooltip
              title={
                <Flex vertical>
                  <Typography.Text className="text-white">
                    默认账户用于当对方跟你协同，而你未允许对方读取你的账户信息时，对方给你收付款时取该默认账户做财务记账
                  </Typography.Text>
                  <Typography.Text className="text-white">
                    注：您可以到客户管理或供应商管理去开启允许对方收付款时读取你的账户信息
                  </Typography.Text>
                </Flex>
              }
            />
          </Flex>
        );
      },
      render: (defaultAccount, record) => {
        return (
          <Switch
            checked={Boolean(defaultAccount)}
            onChange={() => {
              handleSetDefaultAccount(record.id);
            }}
          />
        );
      },
    },
    {
      title: '操作',
      key: 'opts',
      fixed: 'right',
      width: ColumnWidth.Action,
      render: (_, record) => {
        const onClickToDetail = () => {
          openTab(routerMap.financeAccountDetail.route, {
            search: {
              id: record.id,
              name: record.settleAccountName,
            },
          });
        };
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <AddOrEditAccountModal
                    type="edit"
                    record={record as FinanceSettleAccountDTO}
                    accountTypeOptions={accountTypeOptions}
                    reload={reload}
                    trigger={(onClick) => (
                      <Typography.Link onClick={onClick}>编辑</Typography.Link>
                    )}
                  />
                ),
                key: '编辑',
                show: true,
                authId: '110',
              },
              {
                label: (
                  <Typography.Link onClick={onClickToDetail}>
                    明细账本
                  </Typography.Link>
                ),
                key: '明细账本',
                show: true,
                authId: '945',
              },
              {
                label: (
                  <Typography.Link
                    onClick={() => onDelete(record as FinanceSettleAccountDTO)}
                  >
                    删除
                  </Typography.Link>
                ),
                key: '删除',
                show: true,
                authId: '111',
              },
              {
                label: (
                  <AddOrEditAccountModal
                    type="copy"
                    record={record as FinanceSettleAccountDTO}
                    accountTypeOptions={accountTypeOptions}
                    reload={reload}
                    trigger={(onClick) => (
                      <Typography.Link onClick={onClick}>复制</Typography.Link>
                    )}
                  />
                ),
                key: '复制',
                show: true,
                authId: '109',
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.financeAccountMgmt.name}
                    searchSource={SystemLogType.ERP}
                    id={record.id}
                    tableId="1736304267"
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
    formItemProps: { label: '快速查询', name: 'labelValue' },
    fieldProps: { placeholder: '请输入账户编码/名称查询' },
  },
  {
    type: 'select',
    formItemProps: { label: '状态', name: 'enable' },
    fieldProps: {
      placeholder: '请选择',
      options: [
        { label: '启用', value: 1 },
        { label: '停用', value: 0 },
      ],
    },
  },
];

export const summaryData = [
  {
    key: 'balance',
  },
];
