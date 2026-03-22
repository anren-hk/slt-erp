import { useMemo } from 'react';
import { OrderReceiverInfo } from '@/components/biz';
import { usePrintShipmentContext } from '../../context/PageContext';

export const ReceiverInfo = () => {
  const { selectedRow } = usePrintShipmentContext();

  const {
    id,
    mallOrderId,
    plainOrderFlag,
    receiverName,
    receiverMobile,
    receiverTel,
    province,
    city,
    area,
    town,
    receiverAddress,
    lastAddressId,
  } = selectedRow || {};

  const OrderReceiverInfoProps = useMemo(() => {
    return {
      canEdit: false,
      isPlaintext: !!plainOrderFlag,
      mallOrderId,
      orderId: id,
      receiverInfo: {
        receiverName,
        receiverMobile,
        receiverTel,
        province,
        city,
        area,
        town,
        receiverAddress,
        lastAddressId,
      },
    };
  }, [
    area,
    city,
    id,
    lastAddressId,
    mallOrderId,
    plainOrderFlag,
    province,
    receiverAddress,
    receiverMobile,
    receiverName,
    receiverTel,
    town,
  ]);

  return <OrderReceiverInfo type="printShipment" {...OrderReceiverInfoProps} />;
};
