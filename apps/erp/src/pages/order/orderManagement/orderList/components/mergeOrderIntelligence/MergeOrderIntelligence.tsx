import { Modal, msgSuccess, Typography } from '@slt/base-ui';
import { useOrderContext } from '../../../context/PageContext';
import { useMutation } from '@slt/net-query';
import { omsSaleOrderMerge } from '@slt/services';

/**智能合并 */
export const MergeOrderIntelligence = () => {
  const { onReload } = useOrderContext();

  const { mutate: mergeOrder } = useMutation(omsSaleOrderMerge);

  const handleMergeOrder = () => {
    Modal.confirm({
      title: '智能合并',
      content:
        '系统会自动合并所有供应商+店铺+买家账号+收件人信息一致的订单（不需要手动勾选订单），是否继续？',
      okText: '继续合并',
      onOk: async () => {
        const res = await mergeOrder({
          intelligence: true,
        });
        if (res.success) {
          msgSuccess('操作成功');
          onReload();
        }
      },
    });
  };

  return (
    <Typography.Link onClick={handleMergeOrder} authId="770">
      智能合并
    </Typography.Link>
  );
};
