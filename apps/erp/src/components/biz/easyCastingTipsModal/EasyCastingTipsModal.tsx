import { ModalOpenPriorityEnum } from '@/constants/common';
import { useModalOpenPriority } from '@/hooks/useModalOpenPriority';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { Modal, Typography } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { fundFinanceEasyInvestRepayOverdueMessageRemind } from '@slt/services';
import { useCallback, useState } from 'react';

/** 易投流待还账单提示弹窗 */
export const EasyCastingTipsModal = () => {
  const [visible, setVisible] = useState(false);
  const [tipsText, setTipsText] = useState('');

  const { openTab } = useOpenTab();
  const { mutate: queryOverdueAmount } = useMutation(
    fundFinanceEasyInvestRepayOverdueMessageRemind,
  );

  /** 点击去还款跳转易投流页面 */
  const handleToEasyCastingPage = useCallback(() => {
    openTab(routerMap.easyCasting.route, {
      tabSearch: { showBillList: true },
    });
  }, [openTab]);

  const handleShowModal = useCallback(async () => {
    const { success, data } = await queryOverdueAmount();
    if (success && data) {
      setVisible(true);
      setTipsText(data);
      return true;
    }
  }, [queryOverdueAmount]);

  const onCancel = useCallback(() => {
    setVisible(false);
    setTipsText('');
  }, []);

  const { onCloseModal } = useModalOpenPriority({
    priority: ModalOpenPriorityEnum.EasyCastingTipsModal,
    showModal: handleShowModal,
    onCancel,
  });

  return visible ? (
    <Modal
      type="view"
      title="提示"
      okText="去还款"
      destroyOnClose
      open={visible}
      onOk={handleToEasyCastingPage}
      onCancel={onCloseModal}
    >
      <Typography.Text>{tipsText}</Typography.Text>
    </Modal>
  ) : null;
};
