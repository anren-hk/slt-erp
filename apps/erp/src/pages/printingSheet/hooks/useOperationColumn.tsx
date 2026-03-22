import { useCallback } from 'react';
import {
  ApplyBillStatusType,
  DeliveryStatusType,
  NotifyBillStatusType,
  QuoteStatusType,
  ReceiptStatusType,
  type UseOperationOptions,
} from '../types';
import {
  ColumnWidth,
  TableOperationGroup,
  Typography,
  type OperationGroupListType,
} from '@slt/base-ui';
import { type PrintingBillVO } from '@slt/services';
import { DeleteModal } from '../components/modal/DeleteModal';
import { ConfirmOrderModal } from '../components/modal/ConfirmOrderModal';
import { QuotationModal } from '../components/modal/QuotationModal';
import { SampleSendModal } from '../components/modal/SampleBookSendModal';
import { ShippingModal } from '../components/modal/ShippingModal';
import { CloseApplyModal } from '../components/modal/CloseApplyModal';
import { ConfirmQuotationModal } from '../components/modal/ConfirmQuotationModal';
import { ConfirmReceiptModal } from '../components/modal/ConfirmReceiptModal';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

const { Link } = Typography;

/** 获取列表的操作列 */
export const useOperationColumn = (options: UseOperationOptions) => {
  const { type, tableRef } = options;
  const { openTab } = useOpenTab();

  const handleToEdit = useCallback(
    (record: PrintingBillVO) => {
      openTab(routerMap.printingApplyForSheetEdit.route, {
        search: { id: record.id },
      });
    },
    [openTab],
  );

  const handleToAdd = useCallback(
    (record: PrintingBillVO) => {
      openTab(routerMap.printingApplyForSheetAdd.route, {
        search: { id: record.id },
      });
    },
    [openTab],
  );

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  /** 获取印刷申请单的相关操作 */
  const getApplyOperationList = useCallback(
    (record: PrintingBillVO) => {
      const copyOperation: OperationGroupListType = {
        key: 'copy',
        label: (
          <Link onClick={() => handleToAdd(record)} authId="2219">
            复制
          </Link>
        ),
        show: true,
      };
      const editOperation: OperationGroupListType = {
        key: 'edit',
        label: (
          <Link onClick={() => handleToEdit(record)} authId="2220">
            编辑
          </Link>
        ),
        show: true,
      };
      const deleteOperation: OperationGroupListType = {
        key: 'delete',
        label: (
          <DeleteModal
            params={{ id: record.id }}
            cb={reloadTable}
            type={type}
          />
        ),
        show: true,
      };
      const closeOperation: OperationGroupListType = {
        key: 'close',
        label: <CloseApplyModal record={record} cb={reloadTable} />,
        show: true,
      };
      const confirmQuotationOperation: OperationGroupListType = {
        key: 'confirm',
        label: (
          <ConfirmQuotationModal
            record={record}
            cb={() => tableRef.current?.reload()}
          />
        ),
        show: true,
      };
      const confirmReceiptOperation: OperationGroupListType = {
        key: 'confirmReceipt',
        label: <ConfirmReceiptModal record={record} cb={reloadTable} />,
        show: true,
      };
      if (record.billStatus === ApplyBillStatusType.草稿) {
        return [editOperation, copyOperation, deleteOperation];
      }
      if (
        record.billStatus === ApplyBillStatusType.已关闭 ||
        record.billStatus === ApplyBillStatusType.已拒绝
      ) {
        return [copyOperation, deleteOperation];
      }
      if (record.billStatus === ApplyBillStatusType.待接单) {
        return [editOperation, closeOperation, copyOperation];
      }
      if (
        record.billStatus === ApplyBillStatusType.已接单 &&
        record.offerStatus === QuoteStatusType.未报价
      ) {
        return [closeOperation, copyOperation];
      }
      if (
        record.billStatus === ApplyBillStatusType.已接单 &&
        record.offerStatus === QuoteStatusType.待确认报价
      ) {
        return [confirmQuotationOperation, closeOperation, copyOperation];
      }
      if (
        record.offerStatus === QuoteStatusType.已确认报价 &&
        record.deliveryStatus === DeliveryStatusType.未发货
      ) {
        return [copyOperation];
      }
      if (
        (record.deliveryStatus === DeliveryStatusType.部分发货 ||
          record.deliveryStatus === DeliveryStatusType.全部发货) &&
        (record.receivedStatus === ReceiptStatusType.未收货 ||
          record.receivedStatus === ReceiptStatusType.部分收货)
      ) {
        return [confirmReceiptOperation, copyOperation];
      }
      if (
        record.deliveryStatus === DeliveryStatusType.全部发货 &&
        record.receivedStatus === ReceiptStatusType.全部收货
      ) {
        return [copyOperation];
      }
      return [];
    },
    [tableRef, handleToEdit, reloadTable, handleToAdd, type],
  );
  /** 获取印刷通知单的相关操作 */
  const getNotifyOperationList = useCallback(
    (record: PrintingBillVO) => {
      const deleteOperation: OperationGroupListType = {
        key: 'delete',
        label: (
          <DeleteModal
            type={type}
            params={{ id: record.id }}
            cb={() => tableRef.current?.reload()}
          />
        ),
        show: true,
      };
      const confirmOrderOperation: OperationGroupListType = {
        key: 'confirm',
        label: (
          <ConfirmOrderModal
            record={record}
            cb={() => tableRef.current?.reload()}
          />
        ),
        // authId: '822',
        show: true,
      };
      const quotationOperation: OperationGroupListType = {
        key: 'offer',
        label: (
          <QuotationModal
            record={record}
            cb={() => tableRef.current?.reload()}
          />
        ),
        // authId: '943',
        show: true,
      };
      const updateOfferOperation: OperationGroupListType = {
        key: 'updateOffer',
        label: (
          <QuotationModal
            billId={record.id}
            record={record}
            cb={() => tableRef.current?.reload()}
          />
        ),
        show: true,
      };
      const bookDeliveryOperation: OperationGroupListType = {
        key: 'bookDelivery',
        label: (
          <SampleSendModal
            record={record}
            cb={() => tableRef.current?.reload()}
          />
        ),
        show: true,
      };
      const deliveryOperation: OperationGroupListType = {
        key: 'delivery',
        label: (
          <ShippingModal
            record={record}
            cb={() => tableRef.current?.reload()}
          />
        ),
        show: true,
      };
      if (
        record.billStatus === NotifyBillStatusType.已关闭 ||
        record.billStatus === NotifyBillStatusType.已拒绝
      ) {
        return [deleteOperation];
      }
      if (record.billStatus === NotifyBillStatusType.待接单) {
        return [confirmOrderOperation];
      }
      if (
        record.billStatus === NotifyBillStatusType.已接单 &&
        record.offerStatus === QuoteStatusType.未报价
      ) {
        return [quotationOperation];
      }
      if (
        record.billStatus === NotifyBillStatusType.已接单 &&
        record.offerStatus === QuoteStatusType.待确认报价
      ) {
        return [updateOfferOperation];
      }
      if (
        record.billStatus === NotifyBillStatusType.已接单 &&
        record.offerStatus === QuoteStatusType.已确认报价 &&
        (record.deliveryStatus === DeliveryStatusType.未发货 ||
          record.deliveryStatus === DeliveryStatusType.部分发货)
      ) {
        if (!record?.offerSample || record.sampleDelivery) {
          return [deliveryOperation];
        }
        return [bookDeliveryOperation, deliveryOperation];
      }
      return [];
    },
    [tableRef, type],
  );

  /** 获取印刷申请单列表的操作列 */
  const getOperationColumn = useCallback(() => {
    if (type === 1) {
      return {
        width: ColumnWidth.Action,
        title: '操作',
        key: 'action',
        fixed: 'right',
        render: (_: unknown, record: PrintingBillVO) => {
          const operationList = getApplyOperationList(record);
          return <TableOperationGroup operationList={operationList} />;
        },
      };
    }
    return {
      width: ColumnWidth.Action,
      title: '操作',
      key: 'action',
      fixed: 'right',
      render: (_: unknown, record: PrintingBillVO) => {
        const operationList = getNotifyOperationList(record);
        return <TableOperationGroup operationList={operationList} />;
      },
    };
  }, [type, getApplyOperationList, getNotifyOperationList]);

  return getOperationColumn();
};
