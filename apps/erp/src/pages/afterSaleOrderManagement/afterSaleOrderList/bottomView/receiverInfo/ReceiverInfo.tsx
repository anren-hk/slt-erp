import { OrderReceiverInfo } from '@/components/biz';
import { useOrderContext } from '../../context/PageContext';
import { AfterSaleOrderPermission } from '../../../permission';
import { omsAfterSaleOrderReceiveInfoDecrypt } from '@slt/services';
import { useMutation } from '@slt/net-query';
import { useMemo } from 'react';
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
  } = selectedRow || {};
  const { mutate: afterSaleOrderDecryptReceiveInfo } = useMutation(
    omsAfterSaleOrderReceiveInfoDecrypt,
  );

  const OrderReceiverInfoProps = useMemo(() => {
    let obj = {
      receiverName,
      receiverMobile,
      receiverAddress,
    };
    /**密文时，收件人姓名、手机号、详细地址替换成"*" */
    if (!plainOrderFlag) {
      obj = {
        receiverName: '***',
        receiverMobile: '***',
        receiverAddress: '***',
      };
    }

    return {
      canEdit: false,
      canDecrypt: true,
      isPlaintext: !!plainOrderFlag,
      mallOrderId: id,
      orderId: id,
      receiverInfo: {
        ...obj,
        receiverTel,
        province,
        city,
        area,
        town,
        lastAddressId: lastAddressId?.toString(),
      },
      afterEditCallback: onReload,
    };
  }, [
    area,
    city,
    id,
    lastAddressId,
    onReload,
    plainOrderFlag,
    province,
    receiverAddress,
    receiverMobile,
    receiverName,
    receiverTel,
    town,
  ]);

  return (
    <OrderReceiverInfo
      type="afterSaleOrder"
      authId={AfterSaleOrderPermission.编辑}
      {...OrderReceiverInfoProps}
      handleDecryptCallback={async (decryptType) => {
        const res = await afterSaleOrderDecryptReceiveInfo({
          decryptType,
          afterSaleOrderId: id,
        });
        return res;
      }}
    />
  );
};
