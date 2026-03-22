import { ViewLoanStatus } from '@/pages/easyCasting/data';
import { Tag, Typography } from '@slt/base-ui';
import type { BizTableColumnType } from '@slt/biz-ui';
import { PLACEHOLDER } from '@slt/utils';
import { LoanDetailModal } from '../loanDetailModal/LoanDetailModal';
import type { FinanceEasyInvestPageApplyRecordDTO } from '@slt/services';

const colorMap = {
  [`${ViewLoanStatus['已放款']}`]: 'success',
  [`${ViewLoanStatus['放款中']}`]: 'processing',
  [`${ViewLoanStatus['借款失败']}`]: 'error',
};

export const getColumns = ({ onReload }: { onReload: () => void }) => {
  const columns: BizTableColumnType<FinanceEasyInvestPageApplyRecordDTO>[] = [
    {
      title: '使用渠道',
      key: 'loanType',
    },
    {
      title: '借款订单号',
      key: 'applyCode',
      width: 180,
    },
    {
      title: '申请时间',
      key: 'applyTime',
      width: 'time',
    },
    {
      title: '放款时间',
      key: 'loanTime',
      width: 'time',
    },
    {
      title: '借款金额',
      key: 'totalPrincipal',
    },
    {
      title: '最后还款日',
      key: 'billingDate',
      width: 'time',
    },
    {
      title: '状态',
      key: 'viewLoanStatus',
      valueType: 'tags',
      fieldProps: {
        valueTagEnum: {
          [`${ViewLoanStatus['已放款']}`]: 'success',
          [`${ViewLoanStatus['放款中']}`]: 'processing',
          [`${ViewLoanStatus['借款失败']}`]: 'error',
        },
      },
      render: (_, record) => {
        const { viewLoanStatus, viewLoanStatusName = '' } = record;

        return viewLoanStatus ? (
          <Tag color={colorMap[viewLoanStatus as ViewLoanStatus]}>
            {viewLoanStatusName}
          </Tag>
        ) : (
          PLACEHOLDER
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      fixed: 'right',
      render: (_, record) => {
        const { viewLoanStatus: status } = record;
        /** 借款失败、放款中不展示查看详情按钮 */
        const showDetailBtn = status === ViewLoanStatus['已放款'];
        return showDetailBtn ? (
          <LoanDetailModal
            isLoanOrder
            detailId={record.id}
            onReload={onReload}
          />
        ) : (
          PLACEHOLDER
        );
      },
    },
  ];

  return columns;
};
