import { Button, msgSuccess } from '@slt/base-ui';
import { useCallback } from 'react';
import { useOriginalOrderContext } from '../../../context/PageContext';
import { useMutation } from '@slt/net-query';
import { omsMallOrderBatchAsyncTransferOrder } from '@slt/services';
import { ASYNC_API_SUCCESS_TIPS } from '@slt/utils';

/**手动转单 */
export const TransferOrder = () => {
  const { getCheckedRows, onReload } = useOriginalOrderContext();

  const { mutate: batchAsyncTransferOrder, isMutating } = useMutation(
    omsMallOrderBatchAsyncTransferOrder,
  );

  /**手动转单 */
  const handleBatchTransferOrder = useCallback(async () => {
    const selected = getCheckedRows();
    if (selected?.selectedRowKeys) {
      const res = await batchAsyncTransferOrder({
        mallOrderIdList: selected?.selectedRowKeys,
      });
      if (res.success) {
        msgSuccess(ASYNC_API_SUCCESS_TIPS);
        onReload();
      }
    }
  }, [batchAsyncTransferOrder, getCheckedRows, onReload]);

  return (
    <Button
      onClick={handleBatchTransferOrder}
      loading={isMutating}
      authId="749"
    >
      手动转单
    </Button>
  );
};
