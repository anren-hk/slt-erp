import { useCallback } from 'react';
import { Button, Modal, Alert } from '@slt/base-ui';
import { TmallSubAccountAuthModal } from '@/components/biz';

type Props = {
  visible: boolean;
  onCancel: () => void;
};

export const CheckInfoModal = (props: Props) => {
  const { visible, onCancel } = props;

  const footer = useCallback(() => {
    return (
      <>
        <TmallSubAccountAuthModal
          trigger={<Button type="primary">授权并设置默认子账号</Button>}
        />
        <Button onClick={onCancel}>关闭</Button>
      </>
    );
  }, [onCancel]);

  return (
    <Modal
      type="edit"
      size="s"
      title="提示"
      open={visible}
      footer={footer}
      onCancel={onCancel}
    >
      <Alert
        showIcon
        type="warning"
        message="策略中包含淘宝（天猫）平台的店铺，需要先完成默认退款子账号设置"
        className="mb-sm"
      />
    </Modal>
  );
};
