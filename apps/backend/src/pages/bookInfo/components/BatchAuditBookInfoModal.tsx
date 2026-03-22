import { Button, Flex, Form, Input, Modal, Radio, msgWarn } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { batchOperationConfirm, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { bossBooksChangeApproveOperateBatch } from '@slt/services';
import type { RefObject } from 'react';
import { AuditStatus } from '../constants';

type Props = {
  tableRef: RefObject<BizTableRef<CommonRecord>>;
  reload: () => void;
};

export const BatchAuditBookInfoModal = ({ reload, tableRef }: Props) => {
  const [form] = Form.useForm<{
    status: number;
    auditReason?: string;
  }>();

  const { mutate: changeApproveOperateBatch, isMutating } = useMutation(
    bossBooksChangeApproveOperateBatch,
  );

  const onSubmit = async (cb?: () => void) => {
    const values = await form.validateFields();
    const bookIds = tableRef.current?.getSelectedRows()?.selectedRowKeys ?? [];
    const res = await changeApproveOperateBatch({
      bookIds,
      status: values.status,
      auditReason: values.auditReason,
    });
    if (res.success) {
      batchOperationConfirm({
        response: res,
        tableId: '1743150427',
        reload,
        copyKey: 'isbn',
        getTableColumns: () => [
          {
            title: 'isbn',
            dataIndex: 'isbn',
          },
          {
            title: '图书名称',
            dataIndex: 'bookName',
          },
          {
            title: '失败原因',
            dataIndex: 'failReason',
          },
        ],
      });
      cb?.();
    }
  };

  return (
    <Modal
      title="批量审核图书信息"
      type="edit"
      size="l"
      trigger={<Button authId="2163">批量审核</Button>}
      confirmLoading={isMutating}
      onOk={onSubmit}
      onBeforeTrigger={async () => {
        const selectedRows =
          tableRef.current?.getSelectedRows()?.selectedRows ?? [];
        if (selectedRows.length === 0) {
          msgWarn('请先勾选数据');
          return false;
        } else if (selectedRows.length > 200) {
          msgWarn('单次批量审核条数不允许超过200');
          return false;
        }

        form.resetFields();
        return true;
      }}
    >
      <Flex className="max-h-full flex-1 overflow-hidden" vertical>
        <Flex vertical>
          <Form
            form={form}
            id="auditBookInfoForm"
            labelWidth={100}
            className="w-[600px]"
            enableUnsavedWarning={false}
            initialValues={{
              status: AuditStatus['审核通过'],
            }}
          >
            <Form.Item
              label="审核结果"
              name="status"
              rules={[{ required: true, message: '审核结果必填' }]}
            >
              <Radio.Group
                options={[
                  { label: '通过', value: AuditStatus['审核通过'] },
                  { label: '不通过', value: AuditStatus['审核不通过'] },
                ]}
              />
            </Form.Item>
            <Form.Item
              noStyle
              shouldUpdate={(prevValues, currentValues) =>
                prevValues.status !== currentValues.status
              }
            >
              {({ getFieldValue }) =>
                getFieldValue('status') === AuditStatus['审核不通过'] ? (
                  <Form.Item
                    label="不通过原因"
                    name="auditReason"
                    rules={[{ required: true, message: '不通过原因必填 ' }]}
                  >
                    <Input.TextArea
                      placeholder="不通过原因"
                      rows={4}
                      maxLength={200}
                    />
                  </Form.Item>
                ) : null
              }
            </Form.Item>
          </Form>
        </Flex>
      </Flex>
    </Modal>
  );
};
