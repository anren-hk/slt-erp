import { Empty, Modal, Typography } from '@slt/base-ui';

const { Paragraph } = Typography;

export const AuditReasonModal = ({ auditReason }: { auditReason: string }) => {
  return (
    <Modal
      type="view"
      title="失败原因"
      size="m"
      footer={false}
      trigger={<Typography.Link>查看失败原因</Typography.Link>}
    >
      {auditReason ? (
        <Paragraph>{auditReason}</Paragraph>
      ) : (
        <Empty description="暂无失败原因" />
      )}
    </Modal>
  );
};
