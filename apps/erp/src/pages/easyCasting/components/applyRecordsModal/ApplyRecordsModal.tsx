import type {
  ApplyRecordsModalProps,
  ApplyRecordsModalRef,
} from './ApplyRecordsModal.types';
import { BizTable } from '@slt/biz-ui';
import { fundFinanceEasyInvestPageCreditDetail } from '@slt/services';
import { Modal } from '@slt/base-ui';
import { forwardRef, useImperativeHandle } from 'react';
import { useApplyRecordsModal } from './useApplyRecordsModal';

export const ApplyRecordsModal = forwardRef<
  ApplyRecordsModalRef,
  ApplyRecordsModalProps
>((props, ref) => {
  const {
    creditInfo,
    columns,
    modalRef,
    handleShowModal,
    handleCancel,
    handleOk,
  } = useApplyRecordsModal(props);

  useImperativeHandle(ref, () => ({
    showModal: handleShowModal,
    onCancel: handleCancel,
  }));

  return (
    <Modal
      type="view"
      title="申请记录"
      size="xl"
      okText="继续申请"
      ref={modalRef}
      destroyOnClose
      onOk={handleOk}
      onCancel={handleCancel}
    >
      <BizTable
        search={false}
        offAdaptiveHeight
        table={{
          id: '1763187082708',
          rowKey: 'id',
          columns,
          rowSelection: false,
          scroll: { y: 450 },
        }}
        requestConfig={{
          api: fundFinanceEasyInvestPageCreditDetail,
          extraParams: { financeCreditId: creditInfo?.id },
        }}
      />
    </Modal>
  );
});
