import { Modal, msgSuccess, Typography } from '@slt/base-ui';
import { useOrderContext } from '../../../context/PageContext';
import { useMutation } from '@slt/net-query';
import { omsSaleOrderSplitRestore } from '@slt/services';

/**批量拆分还原 */
export const SplitOrderRestore = () => {
  const { getCheckedRows, onReload } = useOrderContext();

  const { mutate: orderSplitRestore } = useMutation(omsSaleOrderSplitRestore);

  const handleClick = () => {
    const selected = getCheckedRows();
    if (selected?.selectedRowKeys) {
      Modal.confirm({
        title: '拆分还原',
        content: '是否确定将选中订单还原到拆分前？',
        onOk: async () => {
          const res = await orderSplitRestore({
            saleOrderIds: selected?.selectedRowKeys,
            operation: 2, //2-拆分还原
          });
          if (res.success) {
            msgSuccess('操作成功');
            onReload();
          }
        },
      });
    }
  };

  return (
    <Typography.Link onClick={handleClick} authId="775">
      拆分还原
    </Typography.Link>
  );
};
