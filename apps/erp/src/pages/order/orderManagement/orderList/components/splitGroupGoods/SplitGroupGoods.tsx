import { useCallback } from 'react';
import { Typography } from '@slt/base-ui';
import { batchOperationConfirm } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { omsSaleOrderBatchSplitBom } from '@slt/services';
import { useOrderContext } from '../../../context/PageContext';

/**拆开组合商品 */
export const SplitGroupGoods = () => {
  const { onReload, getCheckedRows } = useOrderContext();

  const { mutate: splitGroupGoods } = useMutation(omsSaleOrderBatchSplitBom);

  const handleSave = useCallback(
    async (selectedRowKeys: string[]) => {
      const res = await splitGroupGoods({
        saleOrderIdList: selectedRowKeys,
      });
      if (res.success) {
        batchOperationConfirm({
          response: res,
          tableId: 'batchOperateResultList',
          copyKey: 'key',
          reload: onReload,
          getTableColumns: () => [
            {
              title: '订单号',
              key: 'key',
              dataIndex: 'key',
              width: 100,
            },
            {
              title: '失败原因',
              key: 'failReason',
              dataIndex: 'failReason',
              width: 100,
            },
          ],
        });
      }
    },
    [onReload, splitGroupGoods],
  );

  const handleFinish = useCallback(() => {
    const { selectedRowKeys = [] } = getCheckedRows() || {};
    if (selectedRowKeys?.length) {
      void handleSave(selectedRowKeys);
    }
  }, [getCheckedRows, handleSave]);

  return (
    <Typography.Link onClick={handleFinish} authId="2328">
      拆开组合商品
    </Typography.Link>
  );
};
