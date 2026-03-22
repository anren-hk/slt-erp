import React, { useCallback, useState } from 'react';
import { isNil } from 'lodash-es';
import {
  Flex,
  Form,
  Switch,
  Typography,
  Modal,
  msgSuccess,
  Radio,
  IconFont,
  useAuthProps,
  SysTooltip,
} from '@slt/base-ui';
import { useActions } from '@/store/system';
import { omsBusinessConfigGet, omsBusinessConfigUpdate } from '@slt/services';
import { useMutation } from '@slt/net-query';
import { OrderLayoutEnum } from '../../../constants';
import {
  InterceptLossOrderSetting,
  type InterceptLossOrderConfigDTO,
} from './components/InterceptLossOrderSetting';

type Props = {
  authId?: string;
  title?: string | React.ReactNode;
  btnText?: string | React.ReactNode;
};

export const OrderSetting = (props: Props) => {
  const { authId, btnText, title } = props;
  const [configInfo, setConfigInfo] = useState<InterceptLossOrderConfigDTO>({});
  const [visible, setVisible] = useState(false);

  const [form] = Form.useForm<{
    saleOrderDisplayType: number;
  }>();

  const { mutate: getSystemConfig } = useMutation(omsBusinessConfigGet);
  const { mutate: updateConfig, isMutating: loading } = useMutation(
    omsBusinessConfigUpdate,
  );

  const { hasAuth } = useAuthProps({
    authId,
  });
  const { setOrderLayoutInfo } = useActions();

  const handleInit = async () => {
    const res = await getSystemConfig({
      group: 1, // 2 为 原始订单
    });

    if (res.success && res?.data) {
      const {
        interceptLosses,
        interceptLossesAmount,
        saleOrderDisplayType = OrderLayoutEnum.LeftTopBottom,
      } = res.data;
      form.setFieldsValue({
        saleOrderDisplayType,
      });
      setConfigInfo({
        interceptLosses: Boolean(interceptLosses),
        interceptLossesAmount: !isNil(interceptLossesAmount)
          ? Number(interceptLossesAmount)
          : undefined,
      });
    }
    return true;
  };

  const handleSave = useCallback(
    (cb: () => void) => {
      void form.validateFields().then(async (values) => {
        const { saleOrderDisplayType } = values;
        const res = await updateConfig({
          group: 1,
          saleOrderDisplayType,
        });
        if (res.success) {
          msgSuccess('保存成功');
          setOrderLayoutInfo({ saleOrderDisplayType });
          setConfigInfo({});
          cb();
        }
      });
    },
    [form, setOrderLayoutInfo, updateConfig],
  );

  const onSwitchChange = useCallback(() => {
    setVisible(true);
  }, []);

  const handleCancel = useCallback((value?: InterceptLossOrderConfigDTO) => {
    setVisible(false);
    value && setConfigInfo(value);
  }, []);

  return (
    <>
      <Modal
        title={title}
        type="edit"
        size="m"
        destroyOnClose
        trigger={<Typography.Link>{btnText || title}</Typography.Link>}
        confirmLoading={loading}
        onBeforeTrigger={handleInit}
        onOk={handleSave}
      >
        <Form form={form} enableUnsavedWarning={false}>
          {hasAuth ? (
            <Flex className="pb-sm" vertical>
              <Flex className="pb-xs">
                <Typography.Text className="pr-sm">
                  拦截亏损订单
                </Typography.Text>
                <Switch
                  value={configInfo?.interceptLosses}
                  onChange={onSwitchChange}
                />
              </Flex>
              <Typography.Text className="text-text-secondary">
                开启之后，系统将拦截亏损订单不会推送给供应商（换货/补发不会拦截）
              </Typography.Text>
            </Flex>
          ) : null}
          <Form.Item
            label="切换页面布局"
            name="saleOrderDisplayType"
            initialValue={1}
            labelCol={{ span: 24 }}
            className="!mb-0"
          >
            <Radio.Group>
              <Radio value={OrderLayoutEnum.LeftTopBottom}>
                <Flex vertical>
                  <IconFont
                    type="icon-zuoyoushangxia"
                    className="text-[60px]"
                  />
                  <Typography.Text className="text-center">
                    左上下结构
                  </Typography.Text>
                </Flex>
              </Radio>
              <Radio value={OrderLayoutEnum.LeftRight} className="ml-lg">
                <Flex vertical>
                  <IconFont type="icon-zuoyou" className="text-[60px]" />
                  <Typography.Text className="text-center">
                    左右结构
                    <SysTooltip title="左右结构时，商品信息和收件人信息一同展示在订单主表" />
                  </Typography.Text>
                </Flex>
              </Radio>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Modal>
      <InterceptLossOrderSetting
        visible={visible}
        configInfo={configInfo}
        onCancel={handleCancel}
      />
    </>
  );
};
