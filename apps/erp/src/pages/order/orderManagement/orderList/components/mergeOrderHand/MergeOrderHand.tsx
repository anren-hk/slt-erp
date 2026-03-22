import { useCallback } from 'react';
import { Modal, msgSuccess, Typography } from '@slt/base-ui';
import { useOrderContext } from '../../../context/PageContext';
import { useMutation } from '@slt/net-query';
import { omsSaleOrderMerge, type SaleOrderPageDTO } from '@slt/services';
import { OrderStatus } from '../../../constants';

type Props = {
  /**发货中的订单允许合并 */
  canMergeShipping?: boolean;
};

/**手工合并 */
export const MergeOrderHand = (props: Props) => {
  const { canMergeShipping = false } = props;
  const { tableRef, onReload } = useOrderContext();

  const { mutate: mergeOrder } = useMutation(omsSaleOrderMerge);

  const handleMergeOrder = useCallback(
    (saleOrderIds: string[]) => {
      if (saleOrderIds?.length) {
        Modal.confirm({
          title: '手工合并',
          content:
            '系统会自动合并选中订单中供应商+店铺+买家账号+收件人信息一致的订单，是否继续？',
          okText: '继续合并',
          onOk: async () => {
            const res = await mergeOrder({
              saleOrderIds,
              intelligence: false,
            });
            if (res.success) {
              msgSuccess('操作成功');
              onReload();
            }
          },
        });
      }
    },
    [mergeOrder, onReload],
  );

  const handleCheck = useCallback(
    (selectedRows: SaleOrderPageDTO[]) => {
      /**待审核、异常 */
      const allowOrderStatus = [OrderStatus.WaitAudit, OrderStatus.Exception];

      /**订单配置-合并规则，发货中的订单允许合并 */
      if (canMergeShipping) {
        allowOrderStatus.push(OrderStatus.Delivering);
      }

      const result =
        selectedRows?.filter(
          (item) =>
            item.orderStatus && allowOrderStatus.includes(+item.orderStatus),
        )?.length >= 2;

      if (!result) {
        Modal.warning({
          title: '提示',
          content: `请至少选中2个待审核或异常${canMergeShipping ? '或发货中' : ''}订单再操作手工合并`,
          okText: '关闭',
        });
      }

      return result;
    },
    [canMergeShipping],
  );

  const handleClick = useCallback(() => {
    const { selectedRows = [], selectedRowKeys = [] } =
      tableRef?.current?.getSelectedRows() || {};
    if (handleCheck(selectedRows)) {
      handleMergeOrder(selectedRowKeys);
    }
  }, [handleCheck, handleMergeOrder, tableRef]);

  return (
    <Typography.Link onClick={handleClick} authId="771">
      手工合并
    </Typography.Link>
  );
};
