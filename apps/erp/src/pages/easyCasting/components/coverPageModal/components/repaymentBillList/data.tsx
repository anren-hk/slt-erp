import { Tag, Typography } from '@slt/base-ui';
import type { BizTableColumnType } from '@slt/biz-ui';
import { PLACEHOLDER } from '@slt/utils';
import { LoanDetailModal } from '../loanDetailModal/LoanDetailModal';
import type { FinanceEasyInvestPageRepayPlanDTO } from '@slt/services';

/** 易投流账单tabKey */
export enum RepaymentBillTabsType {
  '全部待还' = 1,
  '近7日待还' = 2,
  '逾期' = 3,
  '全部' = 4,
}

/** 账单状态 */
export enum RepayStatus {
  '待还款' = 1,
  '已还款' = 2,
  '已逾期' = 3,
  '已坏账' = 4,
}

/** 待还账单包含的账单状态 */
export const waitRepaymentBillStatus = [
  RepayStatus['待还款'],
  RepayStatus['已逾期'],
  RepayStatus['已坏账'],
];

/** 账单所有状态 */
export const allBillStatus = [
  RepayStatus['待还款'],
  RepayStatus['已还款'],
  RepayStatus['已逾期'],
  RepayStatus['已坏账'],
];

const colorMap = {
  [RepayStatus['待还款']]: 'processing',
  [RepayStatus['已还款']]: 'cyan',
  [RepayStatus['已逾期']]: 'processing',
  [RepayStatus['已坏账']]: 'error',
};

export const getColumns = ({ onReload }: { onReload: () => void }) => {
  const columns: BizTableColumnType<FinanceEasyInvestPageRepayPlanDTO>[] = [
    {
      title: '借款订单号',
      key: 'applyCode',
      width: 180,
      render: (
        _,
        record: { applyCode?: string; financeProductName?: string },
      ) => {
        const { applyCode = '', financeProductName = '' } = record;
        return (
          <Typography.Text ellipsis={{ tooltip: applyCode }}>
            {`${financeProductName} | ${applyCode}`}
          </Typography.Text>
        );
      },
    },
    {
      title: '借款时间',
      key: 'loanTime',
      width: 'time',
    },
    {
      title: '借款本金',
      key: 'totalPrincipal',
    },
    {
      title: '应还本金',
      key: 'remainderPrincipal',
    },
    {
      title: '应还服务费',
      key: 'remainderRepayServiceAmount',
    },
    {
      title: '应还总额',
      key: 'remainderRepayAmount',
    },
    {
      title: '账单状态',
      key: 'repayStatus',
      render: (value) => {
        const isOverdue = value === RepayStatus['已逾期'];
        return value ? (
          <Tag color={colorMap[value as RepayStatus]}>
            {isOverdue ? '待还款' : RepayStatus[value]}
          </Tag>
        ) : (
          PLACEHOLDER
        );
      },
    },
    {
      title: '是否逾期',
      key: 'overdue',
      render: (value) => {
        return value ? <Tag color="error">逾期</Tag> : PLACEHOLDER;
      },
    },
    {
      title: '操作',
      key: 'action',
      fixed: 'right',
      render: (_, record) => {
        return (
          <LoanDetailModal
            repaymentBillId={record.id}
            detailId={record.financeLoanApplyRecordId || ''}
            onReload={onReload}
          />
        );
      },
    },
  ];

  return columns;
};
