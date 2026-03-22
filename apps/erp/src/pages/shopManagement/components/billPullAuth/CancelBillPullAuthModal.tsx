import type { ShopListDTO } from '@/hooks/useShopList';
import {
  Button,
  Flex,
  Form,
  Modal,
  msgSuccess,
  Typography,
  TypographyV2,
} from '@slt/base-ui';
import { net } from '@slt/net';
import {
  basicShopCancelAlipayAuthorization,
  basicShopCommSettingPlatformBillAuth,
  basicShopJdCancelAuth,
} from '@slt/services';
import { PlatformTypeEnum } from '@slt/utils';
import { useCallback, useState } from 'react';
import { DescriptionRenderer } from './components/DescriptionRenderer';
import { FormItemRenderer } from './components/FormItemRenderer';
import { usePlatformConfig } from './hooks/usePlatformConfig';
import { externalUrl } from '@/constants/externalUrl';

type Props = {
  shop: ShopListDTO;
  onReload: () => void;
};

export const CancelBillPullAuthModal = (props: Props) => {
  const { shop, onReload } = props;
  const { platformType, id: shopId, platformBillAuthStatus } = shop;
  const { config, isAlipayPlatform, isSwitchPlatform } =
    usePlatformConfig(platformType);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm<{
    autoPullBill?: boolean;
  }>();

  const handleBeforeTrigger = useCallback(() => {
    form.setFieldsValue({
      autoPullBill: !!platformBillAuthStatus,
    });
    return true;
  }, [form, platformBillAuthStatus]);

  const handleCancelBillPullAuthClick = useCallback(() => {
    const open = handleBeforeTrigger();
    setOpen(open);
  }, [handleBeforeTrigger]);

  const handleOk = useCallback(async () => {
    setLoading(true);
    try {
      const values = await form.validateFields();

      if (isAlipayPlatform) {
        const res = await net.fetch(basicShopCancelAlipayAuthorization(shopId));
        if (res.success) {
          setOpen(false);
          onReload();
        }
      } else if (platformType === PlatformTypeEnum.京东) {
        const res = await net.fetch(
          basicShopJdCancelAuth({
            id: shopId,
          }),
        );
        if (res.success) {
          msgSuccess('操作成功，已取消账单拉取授权');
          setOpen(false);
          onReload();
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
          setOpen(false);
          onReload();
        }
      }
    } catch (error) {
      console.error('表单验证失败:', error);
      // 表单验证错误由Ant Design自动处理
    } finally {
      setLoading(false);
    }
  }, [form, isAlipayPlatform, platformType, shopId, onReload]);

  const handleCancel = useCallback(() => {
    // 重置表单
    form.resetFields();
    setOpen(false);
  }, [form]);

  const renderContent = useCallback(() => {
    // 支付宝平台
    if (isAlipayPlatform) {
      return (
        <Flex vertical gap={16}>
          <Typography.Text>{config.cancelTitle}</Typography.Text>
          <Typography.Text type="danger">
            {config.cancelDescription}
          </Typography.Text>
        </Flex>
      );
    }

    // 开关类型平台（抖音、快手、微信小店）
    if (isSwitchPlatform) {
      return (
        <Form enableUnsavedWarning={false} form={form}>
          <FormItemRenderer config={config} />
          <DescriptionRenderer config={config} />
        </Form>
      );
    }

    // 输入类型平台（京东、拼多多）
    return (
      <Flex vertical gap={16}>
        <Typography.Text>{config.cancelTitle}</Typography.Text>
        <Typography.Text type="danger">
          {config.cancelDescription}
        </Typography.Text>
      </Flex>
    );
  }, [isAlipayPlatform, isSwitchPlatform, config, form]);

  const footer = useCallback(() => {
    return (
      <Flex justify="space-between">
        {[
          PlatformTypeEnum.淘宝,
          PlatformTypeEnum.天猫,
          PlatformTypeEnum.淘工厂,
        ].includes(platformType) ? (
          <Flex className="self-center">
            <TypographyV2.Link
              href={externalUrl.alipayBillPullAuthDoc}
              target="_blank"
              className="text-base"
            >
              《支付宝账单拉取授权说明文档》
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
            确认
          </Button>
        </Flex>
      </Flex>
    );
  }, [handleCancel, handleOk, loading, platformType]);

  return (
    <Modal
      type="view"
      title={isSwitchPlatform ? '取消账单拉取授权' : '提示'}
      open={open}
      trigger={
        <TypographyV2.Link onClick={handleCancelBillPullAuthClick}>
          取消账单授权
        </TypographyV2.Link>
      }
      onCancel={handleCancel}
      footer={footer}
    >
      {renderContent()}
    </Modal>
  );
};
