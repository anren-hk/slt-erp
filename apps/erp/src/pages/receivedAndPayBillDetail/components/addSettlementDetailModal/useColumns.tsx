import { useOpenTab } from '@/hooks/useOpenTab';
import { OrderDetails as AfterSaleDetails } from '@/pages/afterSaleOrderManagement/afterSaleOrderDetail/OrderDetails';
import { OrderDetails } from '@/pages/orderDetails/OrderDetails';
import { useUserInfo } from '@/store/system';
import { getPageRouteByBillType } from '@/utils/bill';
import { Typography } from '@slt/base-ui';
import type { ResponsePayReceiveBillData } from '@slt/services';
import { PLACEHOLDER, UserType } from '@slt/utils';
import { useCallback, useMemo } from 'react';

export const useColumns = ({ clientName }: { clientName: string }) => {
  const userInfo = useUserInfo();
  const { openTab } = useOpenTab();
  const isSupplier = useMemo(
    () => userInfo?.tenantType === UserType['客户'],
    [userInfo?.tenantType],
  );

  /** 根据单据类型 跳转单据详情 */
  const handleToDetailByBillTypes = useCallback(
    (record: ResponsePayReceiveBillData) => {
      const billType = record.billType;
      const pageRoute = getPageRouteByBillType(billType);
      pageRoute &&
        openTab(pageRoute, {
          search: { id: record.billId },
        });
    },
    [openTab],
  );

  const columns = useMemo(() => {
    return [
      {
        width: 'time',
        title: '单据日期',
        key: 'billDateTime',
      },
      {
        width: 'billNo',
        title: '单据编号',
        key: 'billNo',
        render: (text: string, record: ResponsePayReceiveBillData) => {
          return text ? (
            <Typography.Link
              copyable
              disabled={isSupplier}
              onClick={() => handleToDetailByBillTypes(record)}
            >
              {text}
            </Typography.Link>
          ) : (
            PLACEHOLDER
          );
        },
        batchCopy: true,
      },
      {
        title: '单据类型',
        key: 'billTypeName',
      },
      {
        title: '业务类型',
        key: 'businessName',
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
      {
        title: clientName,
        key: 'customerName',
      },
      {
        title: '业务员',
        key: 'salesManName',
      },
      {
        title: '单据备注',
        key: 'remark',
      },
      {
        title: '金额',
        key: 'receivableAmount',
      },
      {
        title: '已结算金额',
        key: 'receivedAmount',
      },
      {
        title: '待结算金额',
        key: 'arrearsAmount',
      },
    ];
  }, [clientName, handleToDetailByBillTypes, isSupplier]);

  return { columns };
};
