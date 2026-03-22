import { Alert, Descriptions, Modal } from '@slt/base-ui';
import { forwardRef, useImperativeHandle } from 'react';
import type {
  SubmitConfirmModalProps,
  SubmitConfirmModalRef,
} from './SubmitConfirmModal.types';
import { useSubmitConfirmModal } from './useSubmitConfirmModal';
import { createStyles } from 'antd-style';

const useStyles = createStyles(({ css, token }) => {
  return {
    descriptions: css`
      margin-top: ${token.marginSM}px;
      padding-left: ${token.paddingSM}px;

      .ant-descriptions-item {
        .ant-descriptions-item-label {
          color: ${token.colorBgSolidHover};
        }
      }
    `,
  };
});

export const SubmitConfirmModal = forwardRef<
  SubmitConfirmModalRef,
  SubmitConfirmModalProps
>((props, ref) => {
  const { items, modalRef, handleShowModal, handleOk, handleCancel } =
    useSubmitConfirmModal(props);

  const { styles } = useStyles();

  useImperativeHandle(ref, () => ({
    showModal: handleShowModal,
    onCancel: handleCancel,
  }));

  return (
    <Modal
      ref={modalRef}
      type="edit"
      title="确认输入信息"
      okText="确认提交"
      cancelText="返回修改"
      onOk={handleOk}
      onCancel={handleCancel}
    >
      <Alert
        type="info"
        message="请确保您的信息准确，信息错误可能造成资金冻结或提现失败"
      />
      <Descriptions className={styles.descriptions} column={2} items={items} />
    </Modal>
  );
});
