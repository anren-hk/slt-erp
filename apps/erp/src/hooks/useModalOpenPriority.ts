import { useCallback, useEffect } from 'react';
import type { ModalOpenPriorityEnum } from '@/constants/common';
import { useActions, useModalPriority } from '@/store/system';

type Props = {
  /**弹窗打开顺序 */
  priority: ModalOpenPriorityEnum;
  /**禁止触发
   * @default false
   */
  disable?: boolean;
  /**打开弹窗-需要返回弹窗是否打开状态 */
  showModal: () => Promise<boolean | undefined>;
  /**关闭弹窗 */
  onCancel?: () => void;
};

/**首页弹窗打开先后顺序*/
export const useModalOpenPriority = (props: Props) => {
  const { priority, disable = false, showModal, onCancel } = props;

  const currentPriority = useModalPriority();
  const { setModalPriority } = useActions();

  const onCloseModal = useCallback(() => {
    !disable && setModalPriority(currentPriority + 1);
    onCancel?.();
    //不要onCancel依赖
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPriority, disable, setModalPriority]);

  const onInit = useCallback(async () => {
    if (!disable && currentPriority === priority) {
      const res = await showModal?.();
      !res && onCloseModal();
    }
    //不要showModal依赖
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPriority, disable, onCloseModal, priority]);

  useEffect(() => {
    onInit();
  }, [onInit]);

  return {
    onCloseModal,
  };
};
