import { useUserInfo } from '@/store/system';
import type { StrOption } from '@slt/base-ui';
import {
  Alert,
  Button,
  Flex,
  Form,
  Input,
  Modal,
  msgSuccess,
  Space,
  Switch,
  Typography,
} from '@slt/base-ui';
import { copyToClipboard } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import { supplierMerchantInvite, userLikeName } from '@slt/services';
import { createStyles } from 'antd-style';
import { useCallback, useEffect, useState } from 'react';
import { StaffSelect } from '../appConfigForm/formComponents/StaffSelect';
import type { InviteSupplierModalProps } from './types';

const { Text } = Typography;

type Props = InviteSupplierModalProps;

export const InviteSupplierModal = (props: Props) => {
  const { trigger, id, reload, modalRef } = props;
  const [form] = Form.useForm<{ sales: StrOption }>();
  const [inviteContent, setInviteContent] = useState<string>('');
  const { userId, showName = '' } = useUserInfo() || {};
  const [loading, setLoading] = useState(false);
  const { styles } = useStyles();

  const { mutate: inviteSupplier } = useMutation(supplierMerchantInvite);
  const salesValue = Form.useWatch('sales', form);

  useEffect(() => {
    if (userId) {
      const defaultSales = {
        label: showName,
        value: userId ? `${userId}` : '',
      };
      form.setFieldsValue({
        sales: defaultSales,
      });
    }
  }, [form, userId, showName]);

  const handleGenInviteContent = useCallback(
    async (sales: StrOption) => {
      setLoading(true);
      const res = await inviteSupplier({
        id,
        saleId: sales.value,
        saleName: sales.label,
      }).finally(() => {
        setLoading(false);
      });

      if (res.success) {
        const inviteUrl = res.data;

        // const copyContent = `我是客户【${tenantName}】，邀请您成为我的供应商，点击下方链接同意合作吧\n邀请链接：${inviteUrl}`;
        setInviteContent(inviteUrl);
      }
    },
    [id, inviteSupplier],
  );

  useEffect(() => {
    if (salesValue) {
      void handleGenInviteContent(salesValue);
    }
  }, [handleGenInviteContent, salesValue]);

  const handleCopyInviteContent = async () => {
    await copyToClipboard(inviteContent);
    msgSuccess('复制成功');
    reload?.();
  };

  return (
    <>
      <Modal
        type="edit"
        trigger={trigger}
        destroyOnClose
        size="m"
        title="邀请供应商"
        ref={modalRef}
        footer={false}
      >
        <Form
          id="inviteSupplierModal"
          form={form}
          autoFocusField
          requiredMark={false}
          enableUnsavedWarning={false}
          className={styles.form}
        >
          <Alert
            message={
              <>
                <p>
                  1. 邀请供应商成功后，将自动创建一条业务用途为线上分销的供应商
                </p>
                <p>
                  2.
                  若邀请的供应商在系统内已手动创建，请先将原数据停用，再将原数据的未处理账务手动调整为新供应商的期初账务
                </p>
              </>
            }
            className="mb-ms"
          />
          <Form.Item
            name="sales"
            label="所属销售"
            rules={[{ required: true, message: '请选择所属销售' }]}
          >
            <StaffSelect
              labelInValue
              placeholder="请选择所属销售"
              request={userLikeName}
              allowClear={false}
            />
          </Form.Item>
          <Form.Item label="业务用途">
            <Flex align="center" gap={8}>
              <Switch checked disabled />
              <Text>线上分销</Text>
            </Flex>
          </Form.Item>
          <Form.Item label="邀请链接">
            <Space.Compact style={{ width: '100%' }}>
              <Input
                disabled
                value={inviteContent}
                onCopy={(e) => e.preventDefault()}
              />
              <Button
                loading={loading}
                type="primary"
                onClick={handleCopyInviteContent}
              >
                复制链接
              </Button>
            </Space.Compact>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  form: css`
    & > .ant-form-item {
      margin-bottom: ${token.margin}px;
    }
  `,
}));
