import { externalUrl } from '@/constants/externalUrl';
import type { ShopListDTO } from '@/hooks/useShopList';
import {
  Button,
  Flex,
  Form,
  Modal,
  msgSuccess,
  TypographyV2,
  type FormInstance,
} from '@slt/base-ui';
import { parseJSON } from '@slt/base-utils';
import { net } from '@slt/net';
import {
  basicShopCommSettingPlatformBillAuth,
  basicShopGenerateAlipayAuthorizationUrl,
  basicShopJdSaveSubShopId,
} from '@slt/services';
import { PlatformTypeEnum } from '@slt/utils';
import { useCallback, useState } from 'react';
import { DescriptionRenderer } from './components/DescriptionRenderer';
import { FormItemRenderer } from './components/FormItemRenderer';
import { usePlatformConfig } from './hooks/usePlatformConfig';

type FormValues = {
  jdAccount?: string;
  pddAccount?: string;
  autoPullBill?: boolean;
};

type Props = {
  shop: ShopListDTO;
  onReload: () => void;
};

interface PullAuthContentProps extends Props {
  form: FormInstance<FormValues>;
}

const PullAuthContent = (props: PullAuthContentProps) => {
  const { shop, form } = props;
  const { platformType } = shop;
  const { config } = usePlatformConfig(platformType);

  return (
    <div>
      <Form form={form} enableUnsavedWarning id="1758534932">
        <FormItemRenderer config={config} />
      </Form>
      <Flex vertical gap={8}>
        <DescriptionRenderer config={config} />
      </Flex>
    </div>
  );
};

export const BillPullAuthModal = (props: Props) => {
  const { shop, onReload } = props;
  const { platformType, platformBillAuthStatus, id: shopId, extra } = shop;
  const { isAlipayPlatform, isSwitchPlatform, isJDInput } =
    usePlatformConfig(platformType);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const [form] = Form.useForm<{
    jdAccount?: string;
    pddAccount?: string;
    autoPullBill?: boolean;
  }>();

  const handleBeforeTrigger = useCallback(async () => {
    if (isAlipayPlatform) {
      try {
        // 先通过接口获取链接
        const res = await net.fetch(
          basicShopGenerateAlipayAuthorizationUrl(shop.id),
        );
        if (res.success && res.data) {
          window.open(res.data);
        }
      } catch (err) {
        //
      }
      // 淘宝的支付宝授权，不打开弹窗
      return false;
    } else if (isSwitchPlatform) {
      form.setFieldsValue({
        autoPullBill: !!platformBillAuthStatus,
      });
    } else if (isJDInput) {
      // 京东二级商户号
      const { subShopId } =
        parseJSON<{ subShopId: string }>(extra, 'object') || {};
      form.setFieldsValue({
        jdAccount: subShopId,
      });
    }

    return true;
  }, [
    isAlipayPlatform,
    isSwitchPlatform,
    isJDInput,
    shop.id,
    form,
    platformBillAuthStatus,
    extra,
  ]);

  const handlePullBillAuthClick = useCallback(async () => {
    const open = await handleBeforeTrigger();
    setOpen(open);
  }, [handleBeforeTrigger]);

  const handleSuccess = useCallback(() => {
    setOpen(false);
    onReload();
  }, [onReload]);

  const handleOk = useCallback(async () => {
    setLoading(true);
    try {
      // 表单验证
      const values = await form.validateFields();

      if (platformType === PlatformTypeEnum.京东) {
        const res = await net.fetch(
          basicShopJdSaveSubShopId({
            id: shopId,
            subShopId: values.jdAccount || '',
          }),
        );
        if (res.success) {
          msgSuccess('操作成功，请联系技术支持申请下载对账单');
          handleSuccess();
        }
      } else {
        const res = await net.fetch(
          basicShopCommSettingPlatformBillAuth({
            id: shopId,
            platformBillAuthStatus: values.autoPullBill ? 1 : 0,
          }),
        );
        if (res.success) {
          msgSuccess('操作成功');
          handleSuccess();
        }
      }
    } catch (error) {
      console.error('表单验证失败:', error);
      // 表单验证错误由Ant Design自动处理
    } finally {
      setLoading(false);
    }
  }, [form, platformType, shopId, handleSuccess]);

  const handleCancel = useCallback(() => {
    // 重置表单
    form.resetFields();
    setOpen(false);
  }, [form]);

  const footer = useCallback(() => {
    return (
      <Flex justify="space-between">
        {platformType === PlatformTypeEnum.京东 ? (
          <Flex className="self-center">
            <TypographyV2.Link
              target="_blank"
              className="text-base"
              href={externalUrl.jdBillPullAuthDoc}
            >
              《京东账单拉取授权说明文档》
            </TypographyV2.Link>
          </Flex>
        ) : (
          <div />
        )}
        <Flex gap={8}>
          <Button key="cancel" onClick={handleCancel}>
            取消
          </Button>
          <Button loading={loading} type="primary" onClick={handleOk}>
            确认授权
          </Button>
        </Flex>
      </Flex>
    );
  }, [handleCancel, handleOk, loading, platformType]);

  return (
    <Modal
      type="view"
      title="账单拉取授权"
      open={open}
      trigger={
        <TypographyV2.Link onClick={handlePullBillAuthClick}>
          账单拉取授权
        </TypographyV2.Link>
      }
      onCancel={handleCancel}
      footer={footer}
    >
      <PullAuthContent {...props} form={form} />
    </Modal>
  );
};
