import { Button, Flex, Modal, RedoOutlined, Typography } from '@slt/base-ui';
import { BizTable, ExportBusinessType } from '@slt/biz-ui';
import type { PaymentRecordsModalProps } from './PaymentRecordsModal.types';
import { fundMemberDistributionPayJourPage } from '@slt/services';
import { usePaymentRecordsModal } from './usePaymentRecordsModal';

export const PaymentRecordsModal = (props: PaymentRecordsModalProps) => {
  const {
    record,
    modalRef,
    tableRef,
    columns,
    handleShowModal,
    handleCancel,
    handleReload,
  } = usePaymentRecordsModal(props);

  return (
    <Modal
      type="view"
      title="支付记录"
      size="l"
      ref={modalRef}
      destroyOnClose
      footer={false}
      classNames={{
        body: '!pt-0',
      }}
      trigger={
        <Button size="small" onClick={handleShowModal}>
          支付记录
        </Button>
      }
      onCancel={handleCancel}
    >
      <BizTable
        search={false}
        offAdaptiveHeight
        table={{
          id: '1763884764599',
          rowKey: 'id',
          columns,
          tableRef,
          rowSelection: false,
          scroll: { y: 450 },
        }}
        requestConfig={{
          api: fundMemberDistributionPayJourPage,
          extraParams: { payChannelAccountId: record?.id },
        }}
        exportConfig={{
          businessType: ExportBusinessType.分销资金支付记录,
          authId: '',
          exportExtraParams: { id: record?.id },
        }}
        toolbar={{
          right: (
            <Flex align="center" gap={12}>
              <Typography.Link className="text-base" onClick={handleReload}>
                <RedoOutlined />
              </Typography.Link>
            </Flex>
          ),
        }}
      />
    </Modal>
  );
};
