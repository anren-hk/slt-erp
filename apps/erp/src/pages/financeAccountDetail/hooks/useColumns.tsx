import { useOpenTab } from '@/hooks/useOpenTab';
import { ColumnWidth, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BusinessBillDTO } from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';
import { useMemo } from 'react';

export const useColumns = () => {
  const { openBillDetailTabByBillType } = useOpenTab();

  const columns = useMemo(() => {
    return [
      {
        title: '单据日期',
        key: 'billDateTime',
        width: ColumnWidth.Time,
      },
      {
        title: '单据编号',
        key: 'billNo',
        width: ColumnWidth.Phone,
        render: (_: unknown, record: CommonRecord) => {
          if (record?.billNo) {
            const onClick = () => {
              if (record.billType && record.billId) {
                openBillDetailTabByBillType(record.billId, record.billType);
              }
            };
            return (
              <Typography.Link onClick={onClick}>
                {record?.billNo}
              </Typography.Link>
            );
          } else {
            return PLACEHOLDER;
          }
        },
      },
      {
        title: '单据类型',
        key: 'billTypeText',
      },
      {
        title: '业务类型',
        key: 'businessTypeText',
      },
      {
        title: '客户/供应商',
        key: 'targetUserName',
      },
      {
        title: '业务员',
        key: 'saleName',
      },
      {
        title: '部门',
        key: 'departmentName',
      },
      {
        title: '单据备注',
        key: 'billRemark',
        width: ColumnWidth.Remark,
      },
      {
        title: '账户发生额',
        key: 'changeAmount',
        width: ColumnWidth.Number,
        render: (changeAmount: string) => {
          if (changeAmount?.['0'] === '-') {
            return changeAmount;
          } else if (Number(changeAmount) === 0) {
            return changeAmount;
          } else {
            return '+' + changeAmount;
          }
        },
      },
      {
        title: '账户余额',
        key: 'afterAmount',
        width: ColumnWidth.Number,
      },
    ];
  }, [openBillDetailTabByBillType]);

  return { columns };
};
