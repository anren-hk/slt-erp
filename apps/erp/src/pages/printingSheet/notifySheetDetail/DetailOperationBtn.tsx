import { Space } from '@slt/base-ui';
import type { DetailOperationBtnsProps } from './types';
import { useActions } from '@/store/system';
import {
  ApplyBillStatusType,
  DeliveryStatusType,
  QuoteStatusType,
} from '../types';
import { ConfirmOrderModal } from '../components/modal/ConfirmOrderModal';
import { QuotationModal } from '../components/modal/QuotationModal';
import { SampleSendModal } from '../components/modal/SampleBookSendModal';
import { ShippingModal } from '../components/modal/ShippingModal';

export const DetailOperationBtn = (props: DetailOperationBtnsProps) => {
  const { detailData, id } = props;
  const { closeAndRefreshPrevTab } = useActions();

  if (!detailData) {
    return null;
  }

  const { billStatus, offerStatus, deliveryStatus, sampleDelivery } =
    detailData;

  const ConfirmOrderBtn =
    billStatus === ApplyBillStatusType.待接单 ? (
      <ConfirmOrderModal
        record={detailData}
        isBtn
        cb={() => closeAndRefreshPrevTab()}
      />
    ) : null;

  const QuotationBtn =
    billStatus === ApplyBillStatusType.已接单 &&
    offerStatus === QuoteStatusType.未报价 ? (
      <QuotationModal
        record={detailData}
        isBtn
        cb={() => closeAndRefreshPrevTab()}
      />
    ) : null;

  const QuotationUpdateBtn =
    billStatus === ApplyBillStatusType.已接单 &&
    offerStatus === QuoteStatusType.待确认报价 ? (
      <QuotationModal
        record={detailData}
        billId={id}
        isBtn
        cb={() => closeAndRefreshPrevTab()}
      />
    ) : null;

  const SampleBookSendBtn =
    billStatus === ApplyBillStatusType.已接单 &&
    offerStatus === QuoteStatusType.已确认报价 &&
    (deliveryStatus === DeliveryStatusType.未发货 ||
      deliveryStatus === DeliveryStatusType.部分发货) &&
    detailData?.offerSample &&
    !sampleDelivery ? (
      <SampleSendModal
        record={detailData}
        isBtn
        cb={() => closeAndRefreshPrevTab()}
      />
    ) : null;

  const SendBtn =
    billStatus === ApplyBillStatusType.已接单 &&
    offerStatus === QuoteStatusType.已确认报价 &&
    (deliveryStatus === DeliveryStatusType.未发货 ||
      deliveryStatus === DeliveryStatusType.部分发货) ? (
      // eslint-disable-next-line react/jsx-indent
      <ShippingModal
        record={detailData}
        isBtn
        cb={() => closeAndRefreshPrevTab()}
      />
    ) : null;

  return (
    <Space>
      {ConfirmOrderBtn}
      {QuotationBtn}
      {QuotationUpdateBtn}
      {SampleBookSendBtn}
      {SendBtn}
    </Space>
  );
};
