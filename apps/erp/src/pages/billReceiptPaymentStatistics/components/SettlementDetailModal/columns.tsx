/**
 * 结算详情弹窗 - 表格列配置
 */

import type { BizTableColumnType } from '@slt/biz-ui';
import { formatNumToThousands, retainNumberTwoDecimal } from '@slt/base-utils';
import { msgWarn, TypographyV2 } from '@slt/base-ui';

import { useOpenTab } from '@/hooks/useOpenTab';

// 临时的金额格式化函数
const formatMoney = (value: number | null | undefined): string => {
  if (value === null || isNaN(Number(value))) {
    return '0.00';
  }

  const formattedValue = retainNumberTwoDecimal(Number(value)).toFixed(2);
  return formatNumToThousands(formattedValue);
};

import type { SettlementDetailItem } from '../../types';

export const useSettlementDetailColumns = () => {
  const { openBillDetailTabByBillType } = useOpenTab();
  const columns: BizTableColumnType<SettlementDetailItem>[] = [
    {
      title: '单据日期',
      dataIndex: 'billDateTime',
      key: 'billDateTime',
      width: 'time',
    },
    {
      title: '单据编号',
      dataIndex: 'billNo',
      key: 'billNo',
      width: 'billNo',
      render: (text: string, record: any) =>
        record?.id ? (
          <TypographyV2.Link
            onClick={() => {
              if (record?.id) {
                openBillDetailTabByBillType(record?.id, record?.billType);
              }
            }}
          >
            {text || '-'}
          </TypographyV2.Link>
        ) : (
          <TypographyV2.Text>{text || '-'}</TypographyV2.Text>
        ),
    },
    {
      title: '单据类型',
      dataIndex: 'billTypeName',
      key: 'billTypeName',
      width: 'common',
    },
    {
      title: '本次结算金额',
      dataIndex: 'settlementAmount',
      key: 'settlementAmount',
      width: 'number',
    },
    {
      title: '业务员',
      dataIndex: 'salesManName',
      key: 'salesManName',
      width: 'common',
      render: (text: string) => text || '-',
    },
    {
      title: '部门',
      dataIndex: 'departmentName',
      key: 'departmentName',
      width: 'common',
      render: (text: string) => text || '-',
    },
    {
      title: '单据备注',
      dataIndex: 'remark',
      key: 'remark',
      width: 'remark',
      ellipsis: true,
      render: (text: string) => text || '-',
    },
  ];

  return { columns };
};
