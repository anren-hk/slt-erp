import type { TableColumnType } from '@slt/base-ui';
import type { FinanceBillDetailDTO } from '@slt/services';
import { BillTypeEnum } from '@slt/utils';
import { useMemo } from 'react';

export const useColumns = (type: BillTypeEnum) => {
  const accountText = useMemo(() => {
    switch (type) {
      case BillTypeEnum['付款单']:
      case BillTypeEnum['收款单']:
        return '账号';
      case BillTypeEnum['费用单']:
        return '费用项目';
      case BillTypeEnum['其他收入单']:
        return '收入项目';
      default:
        return '';
    }
  }, [type]);

  const settlementTypeTextColumns =
    useMemo((): TableColumnType<FinanceBillDetailDTO>[] => {
      switch (type) {
        case BillTypeEnum['付款单']:
        case BillTypeEnum['收款单']:
          return [
            {
              title: '结算方式名称',
              key: 'settlementTypeText',
              width: '20%',
            },
          ];
        default:
          return [];
      }
    }, [type]);

  const columns = useMemo((): TableColumnType<FinanceBillDetailDTO>[] => {
    return [
      {
        title: '序号',
        key: 'index',
        width: 'rowIndex',
        render: (_, record, index) => index + 1,
      },
      {
        title: `${accountText}编码`,
        key: 'accountNo',
        width: '15%',
      },
      {
        title: `${accountText}名称`,
        key: 'accountName',
        width: '20%',
      },
      ...settlementTypeTextColumns,
      {
        title: '金额',
        key: 'amount',
        width: '20%',
      },
      {
        title: '明细备注',
        key: 'remark',
        width: '20%',
      },
    ];
  }, [accountText, settlementTypeTextColumns]);

  return { columns };
};
