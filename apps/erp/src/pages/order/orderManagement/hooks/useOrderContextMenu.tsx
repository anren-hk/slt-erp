import { useCallback } from 'react';
import type { MenuProps } from '@slt/base-ui';
import { msgSuccess, msgWarn } from '@slt/base-ui';
import { authIdsMap } from '@/constants/authIds';
import { OrderStatus } from '../constants';
import type { SaleOrderAction } from '../types';
import type { SaleOrderPageDTO } from '@slt/services';
import type { OrderDetailsRef } from '../../../orderDetails/OrderDetails';
import type { ApplyAfterSaleRef } from '../orderList/components/applyAfterSale/Index';
import type { EditExpressRef } from '../orderList/components/editExpress/EditExpress';
import type { CancelOrderRef } from '@/pages/orderDetails/components/CancelOrder';
import type { ExceptionModalRef } from '@/components/biz/selectExceptionModal/SelectExceptionModal';
import type { EditExpressSingleRef } from '../orderList/components/editExpressSingle/EditExpressSingle';
export type AuthMenuItem = NonNullable<MenuProps['items']>[number] & {
  authId?: string | number;
};

export interface OrderContextMenuProps {
  generalCheck: (
    type: 'Exception' | 'Approve' | 'Cancel',
    action: SaleOrderAction,
    defaultSelectRows?: SaleOrderPageDTO[],
  ) => void;
  orderDetailsRef: React.RefObject<OrderDetailsRef>;
  applyAfterSaleRef: React.RefObject<ApplyAfterSaleRef>;
  editExpressRef: React.RefObject<EditExpressRef>;
  tableRef: React.RefObject<SaleOrderPageDTO>;
  cancelOrderRef: React.RefObject<CancelOrderRef>;
  turnExceptionRef?: React.RefObject<ExceptionModalRef>;
  editExpressSingleRef?: React.RefObject<EditExpressSingleRef>;
}

export const useOrderContextMenu = (props: OrderContextMenuProps) => {
  const {
    generalCheck,
    orderDetailsRef,
    applyAfterSaleRef,
    editExpressRef,
    cancelOrderRef,
    tableRef,
    turnExceptionRef,
    editExpressSingleRef,
  } = props;
  /** 复制工具函数 */
  const handleCopy = useCallback(
    (
      record: SaleOrderPageDTO,
      field: keyof SaleOrderPageDTO,
      label: string,
    ) => {
      const selectedRows = (tableRef.current?.getSelectedRows()?.selectedRows ||
        []) as unknown as SaleOrderPageDTO[];
      // 如果有勾选则复制勾选的，否则复制当前行的
      const isRecordSelected = selectedRows.some((row) => row.id === record.id);
      const rowsToCopy = isRecordSelected
        ? selectedRows
        : [...selectedRows, record];

      const textToCopy = rowsToCopy
        .map((row: SaleOrderPageDTO) => String(row[field] || '').trim())
        .filter(Boolean)
        .join('\n');

      if (textToCopy) {
        void navigator.clipboard.writeText(textToCopy).then(() => {
          msgSuccess(`${label}已复制到剪贴板`);
        });
      } else {
        msgWarn(`没有可复制的${label}`);
      }
    },
    [tableRef],
  );

  const getRowContextMenu = useCallback(
    (record: SaleOrderPageDTO): AuthMenuItem[] => {
      const status = record?.orderStatus as OrderStatus;

      return [
        {
          key: 'detail',
          label: '订单详情',
          onClick: () => orderDetailsRef.current?.show(record?.id),
        },
        {
          key: 'audit',
          label: '审核',
          disabled: status !== OrderStatus.WaitAudit,
          authId: authIdsMap.order.audit,
          onClick: () => generalCheck('Approve', 'Approve', [record]),
        },
        {
          key: 'exception',
          label: '转异常',
          authId: authIdsMap.order.exception,
          onClick: () => turnExceptionRef?.current?.show([record]),
        },
        {
          key: 'afterSale',
          label: '申请售后',
          disabled: status !== OrderStatus.Delivered,
          authId: authIdsMap.order.applyAfterSale,
          onClick: () => applyAfterSaleRef.current?.show([record]),
        },
        {
          key: 'cancel',
          label: '取消订单',
          disabled: ![
            OrderStatus.WaitPay,
            OrderStatus.WaitAudit,
            OrderStatus.Delivering,
            OrderStatus.Exception,
            OrderStatus.ProcessingPayment,
          ].includes(status),
          authId: authIdsMap.order.cancel,
          onClick: () => {
            cancelOrderRef.current?.show(
              () => generalCheck('Cancel', 'CancelOrder', [record]),
              [record?.id],
            );
          },
        },
        {
          key: 'editExpress',
          label: '修改物流公司',
          disabled: ![
            OrderStatus.WaitPay,
            OrderStatus.WaitAudit,
            OrderStatus.Exception,
          ].includes(status),
          authId: authIdsMap.order.editExpress,
          onClick: () =>
            editExpressSingleRef?.current?.show({
              orderId: String(record.id),
              onReload: () => orderDetailsRef.current?.reload?.() || undefined,
            }),
        },
        {
          key: 'copyInternalId',
          label: '批量复制内部订单号',
          onClick: () => handleCopy(record, 'id', '内部订单号'),
        },
        {
          key: 'copySourceExtOriginalId',
          label: '批量复制原始订单号',
          onClick: () =>
            handleCopy(record, 'sourceExtOriginalId', '原始订单号'),
        },
        {
          key: 'copyLogisticsId',
          label: '批量复制物流单号',
          onClick: () => handleCopy(record, 'logisticsNo', '物流单号'),
        },
        {
          key: 'copyPushId',
          label: '批量复制推送单号',
          onClick: () => handleCopy(record, 'pushErpOrderNo', '推送单号'),
        },
      ];
    },
    [
      generalCheck,
      orderDetailsRef,
      applyAfterSaleRef,
      editExpressRef,
      handleCopy,
    ],
  );

  return { getRowContextMenu };
};
