import {
  Button,
  Checkbox,
  Divider,
  EditOutlined,
  Flex,
  Form,
  Input,
  Modal,
  type ModalProps,
  type ModalRef,
  msgError,
  msgSuccess,
  Typography,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { net } from '@slt/net';
import { merchantRelationInfoGet } from '@slt/services';
import { agreementUrl } from '@slt/utils';
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { EditContactModal } from '../editContactModal/EditContactModal';

const { Text, Link } = Typography;

export type ApplyCooperationModalRef = {
  showModal: () => void;
  closeModal: () => void;
};

export const ApplyCooperationModal = forwardRef<
  ApplyCooperationModalRef,
  Omit<ModalProps, 'type'> & {
    customName: string;
    onConfirm: (params: CommonRecord) => Promise<boolean>;
  }
>((props, ref) => {
  const {
    trigger,
    customName,
    onConfirm: handleOkFromProps,
    onBeforeTrigger,
    ...restModalProps
  } = props;

  const modalRef = useRef<ModalRef>(null);
  const [loading, setLoading] = useState(false);
  const [connectInfo, setConnectInfo] = useState<{
    contact?: string;
    mobile?: string;
  }>({});

  const [form] = Form.useForm();
  const fetchData = useCallback(async () => {
    const response = await net.fetch(merchantRelationInfoGet());
    if (response.success) {
      setConnectInfo({
        contact: response.data?.contact,
        mobile: response.data?.mobile,
      });
      form.setFieldsValue({
        applyInfo: response.data?.applyInfo,
      });
    }
  }, [form]);

  const onFinish = async (values: CommonRecord) => {
    if (!connectInfo.contact || !connectInfo.mobile) {
      msgError('请完善联系信息');
      return;
    }

    setLoading(true);
    const success = await handleOkFromProps({ ...connectInfo, ...values });
    setLoading(false);
    if (success) {
      msgSuccess('已成功提交合作申请，等待合作方授权');
      modalRef.current?.onClose();
    }
  };

  const handleOk = () => {
    form.submit();
  };

  const renderFooter = () => {
    return (
      <Button type="primary" onClick={handleOk}>
        申请合作
      </Button>
    );
  };

  const afterOpenChange = useCallback(() => {
    form.resetFields();
    fetchData();
  }, [form, fetchData]);

  useImperativeHandle(ref, () => ({
    showModal: () => {
      modalRef.current?.onOpen();
    },
    closeModal: () => {
      modalRef.current?.onClose();
    },
  }));

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <Modal
        size="m"
        title="申请合作"
        loading={loading}
        trigger={trigger ? trigger : null}
        afterOpenChange={afterOpenChange}
        footer={renderFooter}
        ref={modalRef}
        onBeforeTrigger={onBeforeTrigger}
        {...restModalProps}
        type="edit"
      >
        <Flex vertical gap={8}>
          <Flex vertical gap={4}>
            <Text className="text-base">
              您正在向
              <Text>【{customName}】</Text>
              发起合作申请
            </Text>
            <Text type="secondary">
              对方同意后，则可以进行【选品】和【铺货】操作
            </Text>
          </Flex>
          <Flex vertical className="bg-[#FAFAFA] px-base py-xs">
            <Flex justify="space-between">
              <Text className="text-base text-[#595959]">
                提交申请后，对方可以查看您的企业联系方式
              </Text>
              <EditContactModal
                maskArea={restModalProps.maskArea}
                trigger={<EditOutlined />}
                value={connectInfo}
                onChange={setConnectInfo}
              />
            </Flex>
            <Divider className="my-xs" />
            <Flex vertical gap={4}>
              <Flex>
                <Text className="text-base" type="secondary">
                  <span className="mr-xxs text-error">*</span>
                  联系人：
                </Text>
                <Text className="text-base">{connectInfo?.contact || '-'}</Text>
              </Flex>
              <Flex>
                <Text className="text-base" type="secondary">
                  <span className="mr-xxs text-error">*</span>
                  联系人电话：
                </Text>
                <Text className="text-base">{connectInfo?.mobile}</Text>
              </Flex>
            </Flex>
          </Flex>
          <Form
            enableUnsavedWarning={false}
            autoFocusField
            form={form}
            onFinish={onFinish}
          >
            <Form.Item name="applyInfo" className="mb-xxs">
              <Input.TextArea
                showCount
                rows={5}
                maxLength={500}
                placeholder="可以添加更多联系方式,方便对方联系您,或者添加合作相关的说明"
              />
            </Form.Item>
            <Form.Item
              name="agreement"
              valuePropName="checked"
              className="mb-0"
              rules={[
                {
                  validator: (_, value) =>
                    value
                      ? Promise.resolve()
                      : Promise.reject(new Error('请勾选我已阅读并充分了解')),
                },
              ]}
            >
              <Checkbox>
                我已阅读并充分了解
                <Typography.Link
                  href={agreementUrl.sltDistributionCooperation}
                  target="_blank"
                >
                  《书链通-供分销合作须知》
                </Typography.Link>
              </Checkbox>
            </Form.Item>
          </Form>
        </Flex>
      </Modal>
    </div>
  );
});
