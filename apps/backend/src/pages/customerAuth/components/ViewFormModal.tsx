import { Button, Form, Modal, Typography } from '@slt/base-ui';
import CommonAuthInfo from './CommonAuthInfo';
import { type ResponseCustomerAuthenticationAuditPage } from '@slt/services';

type ViewFormModalProps = {
  record: ResponseCustomerAuthenticationAuditPage;
};

function ViewFormModal(props: ViewFormModalProps) {
  const { record } = props;
  const [form] = Form.useForm();
  return (
    <Modal
      type="view"
      title="查看认证信息"
      trigger={<Typography.Link>查看</Typography.Link>}
      size="l"
      footer={(onCancel) => {
        return <Button onClick={onCancel}>取消</Button>;
      }}
    >
      <CommonAuthInfo record={record} operationType="view" form={form} />
    </Modal>
  );
}

export default ViewFormModal;
