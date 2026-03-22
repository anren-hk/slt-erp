import { Button, Space } from '@slt/base-ui';
import type { DetailOperationBtnsProps } from './types';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useCallback, useMemo } from 'react';
import type { PrintingBillVO } from '@slt/services';
import { routerMap } from '@/router/routerMap';
import { useActions } from '@/store/system';
import { CloseApplyModal } from '../modal/CloseApplyModal';
import { ConfirmReceiptModal } from '../modal/ConfirmReceiptModal';
import { ConfirmQuotationModal } from '../modal/ConfirmQuotationModal';
import {
  ApplyBillStatusType,
  DeliveryStatusType,
  QuoteStatusType,
  ReceiptStatusType,
} from '../../types';

export const DetailOperationBtn = (props: DetailOperationBtnsProps) => {
  const { record, detailData } = props;
  const { openTab } = useOpenTab();
  const { closeAndRefreshPrevTab } = useActions();

  const dataInfo = useMemo(() => {
    return record || detailData;
  }, [record, detailData]);

  const handleToEdit = useCallback(
    (record: PrintingBillVO) => {
      closeAndRefreshPrevTab();
      openTab(routerMap.printingApplyForSheetEdit.route, {
        search: { id: record.id },
      });
    },
    [openTab, closeAndRefreshPrevTab],
  );

  if (!dataInfo) {
    return null;
  }

  const { billStatus, offerStatus, deliveryStatus, receivedStatus } = dataInfo;

  const EditBtn =
    (billStatus === ApplyBillStatusType.草稿 ||
      billStatus === ApplyBillStatusType.待接单) &&
    offerStatus === QuoteStatusType.未报价 ? (
      <Button
        size="large"
        onClick={() => handleToEdit(dataInfo)}
        authId={{ authId: '2220', authType: 'hidden' }}
      >
        编辑
      </Button>
    ) : null;

  const CloseBtn =
    (billStatus === ApplyBillStatusType.已接单 ||
      billStatus === ApplyBillStatusType.待接单) &&
    (offerStatus === QuoteStatusType.未报价 ||
      offerStatus === QuoteStatusType.待确认报价) ? (
      // eslint-disable-next-line react/jsx-indent
      <CloseApplyModal
        record={dataInfo}
        isBtn
        cb={() => closeAndRefreshPrevTab()}
      />
    ) : null;

  const ConfirmReceiptBtn =
    billStatus === ApplyBillStatusType.已接单 &&
    (deliveryStatus === DeliveryStatusType.部分发货 ||
      deliveryStatus === DeliveryStatusType.全部发货) &&
    receivedStatus !== ReceiptStatusType.全部收货 ? (
      <ConfirmReceiptModal
        record={dataInfo}
        isBtn
        cb={() => closeAndRefreshPrevTab()}
      />
    ) : null;

  const ConfirmQuotationBtn =
    billStatus === ApplyBillStatusType.已接单 &&
    offerStatus === QuoteStatusType.待确认报价 ? (
      <ConfirmQuotationModal
        record={dataInfo}
        isBtn
        cb={() => closeAndRefreshPrevTab()}
      />
    ) : null;

  return (
    <Space>
      {CloseBtn}
      {ConfirmReceiptBtn}
      {ConfirmQuotationBtn}
      {EditBtn}
    </Space>
  );
};
