import {
  Button,
  Condition,
  Flex,
  Form,
  FullSpin,
  msgInfo,
  msgSuccess,
  Partition,
  Switch,
  Typography,
  useDesignToken,
  type FormProps,
} from '@slt/base-ui';
import { EFormItemText, EFormItemTextSpan } from './type';
import PaymentOrder from './PaymentOrder';
import { useQuery } from '@slt/net-query';
import {
  basicDistributionSettingGet,
  basicDistributionSettingUpdate,
  type BasicDistributionSettingResponse,
} from '@slt/services';
import { net } from '@slt/net';
import { ORDER_SETTING_TITLE, ORDER_PAY_SETTING_TITLE } from '../constants';
import { isSubset } from '@slt/utils';
import { useSystemConfigurationContext } from '../PageContext';

function DistributionSetting() {
  const [form] = Form.useForm<BasicDistributionSettingResponse>();
  const { showSaveBtn } = useSystemConfigurationContext();

  const token = useDesignToken();
  const {
    data: distributionData,
    isLoading,
    reload: distributionDataReload,
  } = useQuery(basicDistributionSettingGet());

  const onFinish: FormProps<BasicDistributionSettingResponse>['onFinish'] = (
    values,
  ) => {
    if (!distributionData) {
      return;
    }

    const isSame = isSubset(distributionData, values);
    if (isSame) {
      msgInfo('请勿重复保存');
      return;
    }

    net
      .fetch(
        basicDistributionSettingUpdate({
          ...values,
          id: distributionData.id,
        }),
      )
      .then((res) => {
        if (res.code === 200) {
          msgSuccess('保存成功');
          distributionDataReload();
        } else {
          form.resetFields();
        }
      });
  };
  return (
    <Flex className="h-full min-h-[300px] w-full" vertical>
      {distributionData && !isLoading ? (
        <Form
          form={form}
          enableUnsavedWarning={false}
          onFinish={onFinish}
          initialValues={distributionData}
        >
          <Partition title={ORDER_SETTING_TITLE}>
            <Flex>
              <Form.Item name="canSupplierSplitMyOrder" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Flex vertical className="ml-xs pt-xxs">
                <Typography.Text>{EFormItemText.HasSplitOrder}</Typography.Text>
                <Typography.Text style={{ color: token.colorTextDescription }}>
                  {EFormItemTextSpan.HasSplitOrderSpan}
                </Typography.Text>
              </Flex>
            </Flex>
            <Flex>
              <Form.Item
                name="isShopnameDesensitization"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
              <Typography.Text className="ml-xs pt-xxs">
                {EFormItemText.HasEncryptShopName}
              </Typography.Text>
            </Flex>
            <Flex>
              <Form.Item
                name="isBuyerNicknameDesensitization"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
              <Typography.Text className="ml-xs pt-xxs">
                {EFormItemText.HasEncryptSellerName}
              </Typography.Text>
            </Flex>
            <Flex>
              <Form.Item name="isSelfDelivery" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Flex vertical className="ml-xs pt-xxs">
                <Typography.Text>
                  {EFormItemText.HasPrioritySelfDelivery}
                </Typography.Text>
                <Typography.Text style={{ color: token.colorTextDescription }}>
                  {EFormItemTextSpan.HasPrioritySelfDeliverySpan}
                </Typography.Text>
              </Flex>
            </Flex>
            <Flex>
              <Form.Item name="isSplitOrdersBySupplier" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Flex vertical className="ml-xs pt-xxs">
                <Typography.Text>
                  {EFormItemText.HasAutoSplitOrder}
                </Typography.Text>
                <Typography.Text style={{ color: token.colorTextDescription }}>
                  {EFormItemTextSpan.HasAutoSplitOrderSpan}
                </Typography.Text>
              </Flex>
            </Flex>
          </Partition>
          <Partition title={ORDER_PAY_SETTING_TITLE}>
            <Form.Item className="mb-0" label="支付顺序：">
              <PaymentOrder />
            </Form.Item>
            <Typography.Text style={{ color: token.colorTextDescription }}>
              {EFormItemTextSpan.PaymentOrderSpan}
            </Typography.Text>
          </Partition>
          <Condition visible={showSaveBtn}>
            <Form.Item>
              <Button className="ml-sm" type="primary" htmlType="submit">
                保存
              </Button>
            </Form.Item>
          </Condition>
        </Form>
      ) : null}
      <FullSpin spinning={Boolean(!distributionData || isLoading)} />
    </Flex>
  );
}

export default DistributionSetting;
