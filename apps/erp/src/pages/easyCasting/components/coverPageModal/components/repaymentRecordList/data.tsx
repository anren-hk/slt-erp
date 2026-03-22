import { Tag } from '@slt/base-ui';
import type { BizTableColumnType } from '@slt/biz-ui';
import type { FinanceEasyInvestPageRepayRecordDTO } from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';

export enum LoanRepayType {
  '正常还款' = 1,
  '逾期还款' = 2,
  '退款待还' = 3,
}

export const columns: BizTableColumnType<FinanceEasyInvestPageRepayRecordDTO>[] =
  [
    {
      title: '还款方式',
      key: 'repayModeName',
    },
    {
      title: '使用渠道',
      key: 'financeProductName',
    },
    {
      title: '借款订单号',
      key: 'financeApplyCode',
      width: 180,
    },
    {
      title: '还款时间',
      key: 'gmtCreate',
      width: 'time',
    },
    {
      title: '还款金额',
      key: 'repayAmount',
    },
    {
      title: '是否逾期',
      key: 'loanRepayType',
      render: (_, record) => {
        const { loanRepayType } = record;
        const isOverdue = loanRepayType === LoanRepayType['逾期还款'];

        return isOverdue ? <Tag color="red">逾期</Tag> : PLACEHOLDER;
      },
    },
  ];
