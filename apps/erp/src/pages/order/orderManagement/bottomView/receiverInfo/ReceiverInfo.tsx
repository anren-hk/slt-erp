import { useMemo } from 'react';
import { OrderReceiverInfo } from '@/components/biz';
import { useOrderContext } from '../../context/PageContext';
import { OrderStatus } from '../../constants';
import { isNil } from 'lodash-es';

/**1:普通订单、2：换货订单、3：补发订单、4：线下订单、6：普通订单,分销订单、9：换货订单,分销订单、12：补发订单,分销订单、15：线下订单,分销订单 */
const businessTypeList = [1, 2, 3, 4, 6, 9, 12, 15];

export const ReceiverInfo = () => {
  const { selectedRow, onReload } = useOrderContext();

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
    businessType,
    orderStatus,
  } = selectedRow || {};

  const OrderReceiverInfoProps = useMemo(() => {
    return {
      canEdit:
        !isNil(orderStatus) &&
        !isNil(businessType) &&
        [
          OrderStatus.WaitAudit,
          OrderStatus.WaitPay,
          OrderStatus.Exception,
        ].includes(orderStatus) &&
        businessTypeList.includes(businessType),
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
      afterEditCallback: onReload,
    };
  }, [
    area,
    businessType,
    city,
    id,
    lastAddressId,
    mallOrderId,
    onReload,
    orderStatus,
    plainOrderFlag,
    province,
    receiverAddress,
    receiverMobile,
    receiverName,
    receiverTel,
    town,
  ]);

  return (
    <OrderReceiverInfo type="order" authId="2073" {...OrderReceiverInfoProps} />
  );
};
