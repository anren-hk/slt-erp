import { Form, Modal, msgSuccess, Typography } from '@slt/base-ui';
import CommonAuthInfo from './CommonAuthInfo';
import {
  bossCustomerAuthenticationAuditUpdate,
  type RequestCustomerAuthenticationAuditUpdate,
  type ResponseCustomerAuthenticationAuditPage,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import type { BizTableRef } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import { transformFileUploadDataToUrl } from '@slt/utils';
import { useRef } from 'react';

type EditFormModalProps = {
  record: ResponseCustomerAuthenticationAuditPage;
  tableRef: React.RefObject<
    BizTableRef<ResponseCustomerAuthenticationAuditPage>
  >;
};

function EditFormModal(props: EditFormModalProps) {
  const { record, tableRef } = props;
  const [form] = Form.useForm();
  const detailDataRef = useRef<CommonRecord>(null);
  const { mutate: mutateCustomerAuthenticationAuditUpdate } = useMutation(
    bossCustomerAuthenticationAuditUpdate,
  );

  const handleSave = async (close: () => void) => {
    try {
      await form.validateFields();
    } catch (error) {
      return;
    }

    const formValues = form.getFieldsValue() as CommonRecord;
    const newFormValues = transformFileUploadDataToUrl(formValues, [
      'businessLicense',
      'bookLicense',
      'idCardNationalEmblem',
      'idCardFace',
    ]);
    newFormValues.authenticationStatus = record.authenticationStatus;
    newFormValues.id = record.id;

    if (detailDataRef.current?.gmtModified) {
      newFormValues.gmtModified = detailDataRef.current.gmtModified;
    }

    const res = await mutateCustomerAuthenticationAuditUpdate(
      newFormValues as RequestCustomerAuthenticationAuditUpdate,
    );
    if (res.data) {
      msgSuccess('操作成功');
      tableRef.current?.reload();
      close();
    }
  };

  return (
    <Modal
      type="edit"
      title="编辑认证信息"
      trigger={<Typography.Link>编辑</Typography.Link>}
      size="l"
      onOk={handleSave}
      okText="保存"
    >
      <CommonAuthInfo
        form={form}
        record={record}
        operationType="edit"
        detailDataRef={detailDataRef}
      />
    </Modal>
  );
}

export default EditFormModal;
