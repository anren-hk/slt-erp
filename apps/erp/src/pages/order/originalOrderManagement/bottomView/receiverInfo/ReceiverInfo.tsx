import { useMemo } from 'react';
import { OrderReceiverInfo } from '@/components/biz';
import { useOriginalOrderContext } from '../../context/PageContext';

export const ReceiverInfo = () => {
  const { selectedRow } = useOriginalOrderContext();

  const {
    id,
    plainOrderFlag,
    receiverName,
    receiverMobile,
    receiverTel,
    province,
    city,
    area,
    town,
    receiverAddress,
  } = selectedRow || {};

  const OrderReceiverInfoProps = useMemo(() => {
    return {
      canEdit: false,
      isPlaintext: !!plainOrderFlag,
      mallOrderId: id,
      receiverInfo: {
        receiverName,
        receiverMobile,
        receiverTel,
        province,
        city,
        area,
        town,
        receiverAddress,
      },
    };
  }, [
    area,
    city,
    id,
    plainOrderFlag,
    province,
    receiverAddress,
    receiverMobile,
    receiverName,
    receiverTel,
    town,
  ]);

  return <OrderReceiverInfo type="originOrder" {...OrderReceiverInfoProps} />;
};
