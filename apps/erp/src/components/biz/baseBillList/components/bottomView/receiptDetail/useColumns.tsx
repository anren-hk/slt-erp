import { useOpenTab } from '@/hooks/useOpenTab';
import { OrderDetails } from '@/pages/orderDetails/OrderDetails';
import { Typography } from '@slt/base-ui';
import type { TableColumnType } from '@slt/base-ui';
import type { BusinessBillDTO } from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';
import { OrderDetails as AfterSaleDetails } from '@/pages/afterSaleOrderManagement/afterSaleOrderDetail/OrderDetails';
import { useMemo } from 'react';

export const useColumns = () => {
  const { openBillDetailTabByBillType } = useOpenTab();

  const columns = useMemo((): TableColumnType<BusinessBillDTO>[] => {
    return [
      {
        width: 'billNo',
        title: '单据编号',
        key: 'businessBillNo',
        batchCopy: true,
        render: (_: unknown, record) => {
          if (record?.businessBillNo) {
            const onClick = () => {
              if (record.billType && record.billId) {
                openBillDetailTabByBillType(record.billId, record.billType);
              }
            };
            return (
              <Typography.Link onClick={onClick} copyable>
                {record?.businessBillNo}
              </Typography.Link>
            );
          } else {
            return PLACEHOLDER;
          }
        },
      },
      {
        title: '单据类型',
        key: 'billTypeName',
      },
      {
        title: '单据日期',
        key: 'businessBillTime',
      },
      {
        title: '业务员',
        key: 'salesManName',
      },
      {
        title: '部门',
        key: 'departmentName',
      },
      {
        title: '单据备注',
        key: 'remark',
      },
      {
        title: '单据金额',
        key: 'receiveAmount',
      },
      {
        title: '本次结算金额',
        key: 'currentAmount',
        render: (_: unknown, record) => {
          return record.settlementAmount;
        },
      },
      {
        title: '店铺',
        key: 'shopName',
      },
      {
        width: 'billNo',
        title: '内部订单号',
        key: 'resourceBillNo',
        batchCopy: true,
        render: (value: string) => {
          return value ? (
            <OrderDetails saleOrderId={value} text={value} copyable />
          ) : null;
        },
      },
      {
        width: 'billNo',
        title: '原始订单号',
        key: 'resourcePlatformBillNo',
        batchCopy: true,
        rowCopy: true,
      },
      {
        width: 'billNo',
        title: '线上交易单号',
        key: 'resourceOnlineBillNo',
        batchCopy: true,
        rowCopy: true,
      },
      {
        width: 'billNo',
        title: '关联售后订单号',
        key: 'relatedAfterOrderNo',
        render: (value: string) => {
          return value ? (
            <AfterSaleDetails saleOrderId={value} text={value} copyable />
          ) : (
            PLACEHOLDER
          );
        },
        batchCopy: true,
      },
    ];
  }, [openBillDetailTabByBillType]);

  return { columns };
};
