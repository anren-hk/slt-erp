import {
  Condition,
  ConfigForm,
  Flex,
  Form,
  Input,
  Modal,
  msgSuccess,
  Radio,
  Tag,
  Typography,
} from '@slt/base-ui';
import type { CooperativeReviewModalProps } from './types';
import { useMutation } from '@slt/net-query';
import { basicDistributorMerchantReview } from '@slt/services';

const { Link } = Typography;

type Props = CooperativeReviewModalProps;

const CooperativeReviewModal = (props: Props) => {
  const { id, record, reload } = props;

  const [form] = Form.useForm<{
    enable: boolean;
    rejectReason?: string;
  }>();

  const { mutate: reviewMerchant, isMutating } = useMutation(
    basicDistributorMerchantReview,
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
      title="客户合作审核"
      trigger={<Link authId="126">审核</Link>}
      confirmLoading={isMutating}
      onOk={handleOk}
    >
      <Form
        id="supplierCooperativeReview"
        autoFocusField
        form={form}
        initialValues={{ enable: 'true' }}
      >
        <Form.Item label="联系信息" className="!mb-0">
          <Condition visible={record?.distributorTenantContact}>
            <Flex gap={16}>
              <Typography.Text>
                {record?.distributorTenantContact ?? '-'}
              </Typography.Text>
              <Typography.Text>
                {record?.distributorTenantMobile ?? '-'}
              </Typography.Text>
            </Flex>
          </Condition>
          <Condition visible={!record?.distributorTenantContact}>
            <Typography.Text>-</Typography.Text>
          </Condition>
        </Form.Item>
        <Form.Item label="申请信息" className="!mb-0">
          <Typography.Text>
            {record?.distributorTenantApplyInfo?.length
              ? record?.distributorTenantApplyInfo
              : '-'}
          </Typography.Text>
        </Form.Item>
        <Form.Item label="申请业务" name="status" className="!mb-0">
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
