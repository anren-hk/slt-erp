import { forwardRef, useImperativeHandle, useMemo } from 'react';
import type {
  FinanceOperateResultModalProps,
  FinanceOperateResultModalRef,
} from './FinanceOperateResultModal.types';
import { useFinanceOperateSuccessModal } from './useFinanceOperateSuccessModal';
import {
  Button,
  Condition,
  Flex,
  Modal,
  Typography,
  IconFont,
} from '@slt/base-ui';
import { isNil } from 'lodash-es';

/** 金融相关操作结果提示弹窗 */
export const FinanceOperateResultModal = forwardRef<
  FinanceOperateResultModalRef,
  FinanceOperateResultModalProps
>((props, ref) => {
  const {
    title,
    firstTips,
    subTips,
    extraNode,
    closeBtnText = '关闭',
    modalRef,
    result,
    size = 'xs',
    handleShowModal,
    handleCancelModal,
    handleClose,
  } = useFinanceOperateSuccessModal(props);

  useImperativeHandle(ref, () => ({
    showModal: handleShowModal,
    onCancel: handleCancelModal,
  }));

  const firstTipsText = useMemo(
    () => (result ? firstTips?.success : firstTips?.fail) ?? '',
    [firstTips?.fail, firstTips?.success, result],
  );

  const subTipsText = useMemo(
    () => (result ? subTips?.success : subTips?.fail) ?? '',
    [result, subTips?.fail, subTips?.success],
  );

  return (
    <Modal
      type="edit"
      size={size}
      title={title}
      ref={modalRef}
      onCancel={handleClose}
      footer={() => {
        return (
          <Button type="primary" onClick={handleClose}>
            {closeBtnText}
          </Button>
        );
      }}
    >
      <Flex vertical justify="center" align="center" className="w-full">
        <Condition visible={!isNil(result)}>
          <IconFont
            type={result ? 'icon-wancheng' : 'icon-shibai'}
            className="text-[64px]"
          />
        </Condition>
        <Condition visible={!!firstTipsText}>
          <Typography.Text className="mt-base text-lg font-[500]">
            {firstTipsText}
          </Typography.Text>
        </Condition>
        <Condition visible={!!subTipsText}>
          <Typography.Text className="mt-xxs text-text-secondary">
            {subTipsText}
          </Typography.Text>
        </Condition>
      </Flex>
      {extraNode}
    </Modal>
  );
});
