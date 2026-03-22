import {
  Form,
  Input,
  Modal,
  msgSuccess,
  Radio,
  Tag,
  Typography,
} from '@slt/base-ui';
import type { SupplierMerchantReviewParams } from '@slt/services';
import { supplierMerchantReview } from '@slt/services';
import { useMutation } from '@slt/net-query';

const { Link } = Typography;

type Props = {
  id: string;
  reload: () => void;
};

const CooperativeReviewModal = ({ id, reload }: Props) => {
  const [form] = Form.useForm<SupplierMerchantReviewParams>();
  const { mutate: reviewMerchant, isMutating } = useMutation(
    supplierMerchantReview,
  );

  const handleOk = () => {
    form.validateFields().then(async (values) => {
      const res = await reviewMerchant({ ...values, id });
      if (res.success) {
        msgSuccess('操作成功');
        reload();
      }
    });
  };

  return (
    <Modal
      type="edit"
      title="供应商合作审核"
      trigger={<Link>审核</Link>}
      confirmLoading={isMutating}
      onOk={handleOk}
    >
      <Form
        id="supplierCooperativeReview"
        autoFocusField
        form={form}
        initialValues={{ enable: 'true' }}
      >
        <Form.Item label="申请业务" name="status">
          <Tag color="warning">线上分销</Tag>
        </Form.Item>
        <Form.Item label="审核结果" name="enable">
          <Radio.Group
            options={[
              { label: '同意', value: 'true' },
              { label: '拒绝', value: 'false' },
            ]}
          />
        </Form.Item>
        <Form.Item
          noStyle
          shouldUpdate={(prevValues, currentValues) =>
            prevValues.enable !== currentValues.enable
          }
        >
          {({ getFieldValue }) =>
            getFieldValue('enable') === 'false' ? (
              <Form.Item label="拒绝原因" name="rejectReason">
                <Input.TextArea />
              </Form.Item>
            ) : null
          }
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default CooperativeReviewModal;
