import { SupplierSelect } from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { Checkbox, Form, Typography, type FormInstance } from '@slt/base-ui';
import { basicSupplierMerchantSelectInput } from '@slt/services';
import { useCallback } from 'react';

type Props = {
  form: FormInstance;
};

export const SpecifyByOrder = (props: Props) => {
  const { form } = props;
  const { openTab } = useOpenTab();

  const handleLinkGoods = useCallback(() => {
    openTab(routerMap.distributionGoodsMgmt.route);
  }, [openTab]);

  const handleLinkStrategy = useCallback(() => {
    openTab(routerMap.distributeJudgeStrategy.route);
  }, [openTab]);

  return (
    <Form enableUnsavedWarning={false} form={form}>
      <Form.Item
        label="选择供货商"
        name="merchantId"
        rules={[{ required: true, message: '请选择供货商' }]}
      >
        <SupplierSelect
          placeholder="请选择"
          request={basicSupplierMerchantSelectInput}
          params={{
            cooperationStatus: 4, //已合作
            enable: 1,
          }}
        />
      </Form.Item>
      {/* <Form.Item
        name="enableAutoAddDistributionSpu"
        valuePropName="checked"
        initialValue
      >
        <Checkbox disabled>
          将订单中的商品添加到
          <Typography.Link onClick={handleLinkGoods}>分销商品</Typography.Link>
          ，同时创建
          <Typography.Link onClick={handleLinkStrategy}>
            分销判断策略
          </Typography.Link>
        </Checkbox>
      </Form.Item> */}
    </Form>
  );
};
