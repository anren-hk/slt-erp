/**
 * 单据收付款统计 - 表格列配置
 */

import { Button, Space, Tag, TypographyV2 } from '@slt/base-ui';
import type { BizTableColumnType } from '@slt/biz-ui';
import { formatNumToThousands, retainNumberTwoDecimal } from '@slt/base-utils';
import type { BillReceiptPaymentStatisticsDTO } from '@slt/services';
import { BillReceiptPaymentStatisticsAmountType } from '@slt/services';
import { SettlementStatusEnum } from './constants';
import { OrderDetails as AfterSaleOrderDetails } from '@/pages/afterSaleOrderManagement/afterSaleOrderDetail/OrderDetails';
import { useOpenTab } from '@/hooks/useOpenTab';

import { OrderDetails } from '@/pages/orderDetails/OrderDetails';

// 临时的金额格式化函数
const formatMoney = (value: number | null | undefined): string => {
  if (value === null || value === undefined || isNaN(Number(value))) {
    return '0.00';
  }

  const DECIMAL_PLACES = 2;
  const formattedValue = retainNumberTwoDecimal(Number(value)).toFixed(
    DECIMAL_PLACES,
  );
  return formatNumToThousands(formattedValue);
};

interface ColumnsProps {
  onViewSettlementDetail: (record: BillReceiptPaymentStatisticsDTO) => void;
}

export const useColumns = ({ onViewSettlementDetail }: ColumnsProps) => {
  const { openBillDetailTabByBillType } = useOpenTab();
  const columns: BizTableColumnType<BillReceiptPaymentStatisticsDTO>[] = [
    {
      title: '单据日期',
      dataIndex: 'billDateTime',
      key: 'billDateTime',
      width: 'time',
    },
    {
      title: '单据类型',
      dataIndex: 'billTypeName',
      key: 'billTypeName',
      width: 100,
    },
    {
      title: '业务类型',
      dataIndex: 'businessName',
      key: 'businessName',
      width: 100,
    },
    {
      title: '单据编号',
      dataIndex: 'billNo',
      key: 'billNo',
      width: 140,
      batchCopy: true,
      render: (text: string, record: any) =>
        text ? (
          <TypographyV2.Link
            copyable
            onClick={() => {
              openBillDetailTabByBillType(record?.billId, record?.billType);
            }}
          >
            {text}
          </TypographyV2.Link>
        ) : (
          '-'
        ),
    },
    {
      title: '原始订单号',
      dataIndex: 'resourcePlatformBillNo',
      key: 'resourcePlatformBillNo',
      width: 140,
      batchCopy: true,
      rowCopy: true,
      render: (text: string) =>
        text ? <TypographyV2.Text copyable>{text}</TypographyV2.Text> : '-',
    },
    {
      title: '关联售后订单号',
      dataIndex: 'relatedAfterOrderNo',
      key: 'relatedAfterOrderNo',
      batchCopy: true,
      width: 150,
      render: (value: string) =>
        value ? (
          <AfterSaleOrderDetails saleOrderId={value} text={value} copyable />
        ) : (
          '-'
        ),
    },
    {
      title: '店铺',
      dataIndex: 'shopName',
      key: 'shopName',
      width: 120,
      render: (text: string) => text || '-',
    },
    {
      title: '客户',
      dataIndex: 'customerName',
      key: 'customerName',
      width: 120,
    },
    {
      title: '供应商',
      dataIndex: 'supplierName',
      key: 'supplierName',
      width: 120,
    },
    {
      title: '单据金额',
      dataIndex: 'receivableAmount',
      key: 'receivableAmount',
      width: 120,
      render: (value: number) => formatMoney(value),
    },
    {
      title: '已结算金额',
      dataIndex: 'receivedAmount',
      key: 'receivedAmount',
      width: 120,
      render: (value: number, record: BillReceiptPaymentStatisticsDTO) => (
        <Space>
          <TypographyV2.Link onClick={() => onViewSettlementDetail(record)}>
            {formatMoney(value)}
          </TypographyV2.Link>
        </Space>
      ),
    },
    {
      title: '待结算金额',
      dataIndex: 'arrearsAmount',
      key: 'arrearsAmount',
      width: 120,
      render: (value: number) => <span>{formatMoney(value)}</span>,
    },
    {
      title: '结算状态',
      dataIndex: 'receiveStatus',
      key: 'receiveStatus',
      width: 120,
      render: (status: string) => {
        const statusConfig = {
          [SettlementStatusEnum.Unsettled]: {
            color: 'error',
            text: '未结算',
          },
          [SettlementStatusEnum.PartialSettled]: {
            color: 'warning',
            text: '部分结算',
          },
          [SettlementStatusEnum.Settled]: { color: 'success', text: '已结算' },
        };
        const config = statusConfig[status as unknown as SettlementStatusEnum];
        return (
          <Tag className="text-description" color={config?.color}>
            {config?.text}
          </Tag>
        );
      },
    },
    {
      title: '单据备注',
      dataIndex: 'remark',
      key: 'remark',
      width: 'remark',
      ellipsis: true,
    },
    {
      width: 'billNo',
      title: '内部订单号',
      key: 'resourceBillNo',
      batchCopy: true,
      render: (value?: string) => {
        return value ? (
          <OrderDetails saleOrderId={value} text={value} copyable />
        ) : null;
      },
    },
    {
      title: '线上交易单号',
      dataIndex: 'resourceOnlineBillNo',
      key: 'resourceOnlineBillNo',
      width: 'billNo',
    },
    {
      title: '仓库',
      dataIndex: 'warehouseName',
      key: 'warehouseName',
      width: 100,
      render: (text: string) => text || '-',
    },
    {
      title: '业务员',
      dataIndex: 'salesManName',
      key: 'salesManName',
      width: 100,
    },
    {
      title: '部门',
      dataIndex: 'departmentName',
      key: 'departmentName',
      width: 'remark',
      render: (text: string) => text || '-',
    },
  ];

  return { columns };
};
