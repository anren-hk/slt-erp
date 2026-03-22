import { useCallback, useState } from 'react';
import { Flex, Modal } from '@slt/base-ui';
import { GoodsInfoDetailContent } from './GoodsInfoDetailContent';

type Props = {
  /**订单id */
  saleOrderId: string;
  /**商品总件数 */
  goodsNum: number;
};

export const GoodsInfoDetailModal = (props: Props) => {
  const { saleOrderId, goodsNum } = props;
  const [visible, setVisible] = useState(false);

  const showModal = useCallback(() => {
    setVisible(true);
  }, []);

  const handleCancel = useCallback(() => {
    setVisible(false);
  }, []);

  return (
    <Flex className="flex-1" justify="right">
      {goodsNum > 0 ? (
        <div
          className="min-h-[16px] min-w-[16px] cursor-pointer rounded-full border border-primary-border bg-primary-bg text-center leading-[14px] text-primary"
          onClick={showModal}
          title="商品详情"
        >
          {goodsNum}
        </div>
      ) : null}
      <Modal
        type="edit"
        size="xl"
        title="商品详情"
        destroyOnClose
        footer={false}
        open={visible}
        onCancel={handleCancel}
      >
        <GoodsInfoDetailContent saleOrderId={saleOrderId} />
      </Modal>
    </Flex>
  );
};
