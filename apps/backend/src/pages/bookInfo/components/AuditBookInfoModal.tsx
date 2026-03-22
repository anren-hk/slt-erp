import { AddAndEditBase } from '@/pages/bookInfoDetail/AddAndEditBase';
import {
  Form,
  Radio,
  Flex,
  Input,
  Modal,
  Typography,
  msgSuccess,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { bossBooksChangeApproveOperate } from '@slt/services';
import { AuditStatus } from '../constants';

type Props = {
  reviewId?: string;
  id: string;
  reload: () => void;
};

export const AuditBookInfoModal = ({ reviewId, id, reload }: Props) => {
  const [form] = Form.useForm<{
    status: number;
    auditReason?: string;
  }>();

  const { mutate: changeApproveOperate, isMutating } = useMutation(
    bossBooksChangeApproveOperate,
  );

  const onSubmit = async () => {
    const values = await form.validateFields();
    const res = await changeApproveOperate({
      bookId: Number(id),
      status: values.status,
      auditReason: values.auditReason,
    });
    if (res.success) {
      msgSuccess('操作成功');
      reload();
    }
  };

  return (
    <Modal
      title="审核图书信息"
      type="edit"
      size="xl"
      trigger={<Typography.Link>审核</Typography.Link>}
      confirmLoading={isMutating}
      onOk={onSubmit}
    >
      <Flex className="max-h-full flex-1 overflow-hidden" vertical>
        <Flex vertical className="border-b">
          <Form
            form={form}
            id="auditBookInfoForm"
            labelWidth={100}
            className="w-[600px]"
            enableUnsavedWarning={false}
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
        <Flex className="flex-1 overflow-hidden" vertical>
          <AddAndEditBase type="view" reviewId={reviewId} inModal />
        </Flex>
      </Flex>
    </Modal>
  );
};
