import {
  Button,
  Flex,
  Form,
  Input,
  Modal,
  msgSuccess,
  Typography,
} from '@slt/base-ui';
import CommonAuthInfo from './CommonAuthInfo';
import {
  bossCustomerAuthenticationAuditConfirm,
  type RequestCustomerAuthenticationAuditConfirm,
  type ResponseCustomerAuthenticationAuditPage,
} from '@slt/services';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { useRef, useState } from 'react';
import type { CommonRecord } from '@slt/base-utils';
import { AuthStatusTableEnum } from '../type';

type ViewFormModalProps = {
  record: ResponseCustomerAuthenticationAuditPage;
  tableRef: React.RefObject<
    BizTableRef<ResponseCustomerAuthenticationAuditPage>
  >;
};

function AuditFormModal(props: ViewFormModalProps) {
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  const [noPassLoading, setNoPassLoading] = useState(false);
  const detailDataRef = useRef<CommonRecord>(null);
  const [form] = Form.useForm();
  const [modalForm] = Form.useForm();
  const { record, tableRef } = props;
  const { mutate: mutateCustomerAuthenticationAuditConfirm } = useMutation(
    bossCustomerAuthenticationAuditConfirm,
  );

  const handlePassAudit = async () => {
    setPassLoading(true);
    const params: CommonRecord = {
      id: record.id,
      authenticationStatus: AuthStatusTableEnum.审核通过,
      authenticationType: record.authenticationType,
      tenantId: record.tenantId,
    };
    if (detailDataRef.current?.gmtModified) {
      params.gmtModified = detailDataRef.current.gmtModified;
    }

    const res = await mutateCustomerAuthenticationAuditConfirm(
      params as RequestCustomerAuthenticationAuditConfirm,
    );
    if (res.data) {
      msgSuccess('操作成功');
      tableRef.current?.reload();
      setPassLoading(false);
      setIsAuditModalOpen(false);
    }
  };

  const handleNoPassAudit = async () => {
    Modal.confirm({
      title: '审核不通过',
      closable: true,
      width: 420,
      onOk: async () => {
        const result = await form.validateFields();
        const { rejectReason } = result as CommonRecord;
        const params: CommonRecord = {
          id: record.id,
          authenticationStatus: AuthStatusTableEnum.审核不通过,
          authenticationType: record.authenticationType,
          tenantId: record.tenantId,
          rejectReason,
        };
        if (detailDataRef.current?.gmtModified) {
          params.gmtModified = detailDataRef.current.gmtModified;
        }

        const res = await mutateCustomerAuthenticationAuditConfirm(
          params as RequestCustomerAuthenticationAuditConfirm,
        );
        if (res.data) {
          msgSuccess('操作成功');
          tableRef.current?.reload();
          setNoPassLoading(false);
          setIsAuditModalOpen(false);
          form.resetFields();
        }
      },
      content: (
        <Flex vertical>
          <Typography.Text className="mb-base">
            确认拒绝客户发起的实名认证？
          </Typography.Text>
          <Form className="w-full" enableUnsavedWarning={false} form={form}>
            <Form.Item
              label="拒绝原因"
              name="rejectReason"
              rules={[{ required: true, message: '请输入拒绝原因' }]}
            >
              <Input.TextArea maxLength={200} autoSize={{ minRows: 3 }} />
            </Form.Item>
          </Form>
        </Flex>
      ),
      okText: '确认',
    });
  };
  return (
    <Modal
      type="view"
      title="审核认证信息"
      open={isAuditModalOpen}
      trigger={
        <Typography.Link onClick={() => setIsAuditModalOpen(true)}>
          审核
        </Typography.Link>
      }
      size="l"
      onCancel={() => setIsAuditModalOpen(false)}
      footer={(onCancel) => {
        return (
          <>
            <Button onClick={onCancel}>取消</Button>
            <Button loading={noPassLoading} onClick={() => handleNoPassAudit()}>
              审核不通过
            </Button>
            <Button
              type="primary"
              onClick={() => handlePassAudit()}
              loading={passLoading}
            >
              审核通过
            </Button>
          </>
        );
      }}
    >
      <CommonAuthInfo
        record={record}
        operationType="view"
        form={modalForm}
        detailDataRef={detailDataRef}
      />
    </Modal>
  );
}

export default AuditFormModal;
