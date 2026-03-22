import { Flex } from '@slt/base-ui';
import { ReceiverForm } from './components/receiverForm/ReceiverForm';
import { ReceiverDetail } from './components/receiverDetail/ReceiverDetail';
import { useCommonReceiverInfo } from './useCommonReceiverInfo';
import type { OrderReceiverInfoProps } from './types';

/**订单-收货人信息-修改、数据解密 */
export const OrderReceiverInfo = (props: OrderReceiverInfoProps) => {
  const {
    type,
    canEdit,
    canDecrypt,
    showForm,
    addressCascaderRef,
    form,
    receiverDetail,
    isLoading,
    handleCopy,
    handleEdit,
    handleSave,
    handleCancel,
    handleDecrypt,
    handleAddressRecognitionEcho,
    authId,
  } = useCommonReceiverInfo(props);

  return (
    <Flex vertical className="overflow-hidden overflow-y-auto">
      {showForm ? (
        <ReceiverForm
          type={type}
          addressCascaderRef={addressCascaderRef}
          form={form}
          isLoading={isLoading}
          handleSave={handleSave}
          handleCancel={handleCancel}
          handleAddressRecognitionEcho={handleAddressRecognitionEcho}
        />
      ) : (
        <ReceiverDetail
          canEdit={canEdit}
          canDecrypt={canDecrypt}
          authId={authId}
          receiverDetail={receiverDetail}
          handleCopy={handleCopy}
          handleEdit={handleEdit}
          handleDecrypt={handleDecrypt}
        />
      )}
    </Flex>
  );
};
