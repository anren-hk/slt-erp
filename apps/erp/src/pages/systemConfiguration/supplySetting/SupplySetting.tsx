import {
  useDesignToken,
  Flex,
  Switch,
  Typography,
  Button,
  Form,
  type FormProps,
  Partition,
  Radio,
  FullSpin,
  msgSuccess,
  msgInfo,
  Condition,
} from '@slt/base-ui';
import { EFormItemText, EFormItemTextSpan, EPriceDisplayOptions } from './type';
import {
  basicSupplySettingGet,
  basicSupplySettingUpdate,
  type BasicSupplySettingResponse,
} from '@slt/services';
import { useQuery } from '@slt/net-query';
import { net } from '@slt/net';
import { CLIENT_SETTING_TITLE } from '../constants';
import { isSubset } from '@slt/utils';
import { useSystemConfigurationContext } from '../PageContext';

function SupplySetting() {
  const [form] = Form.useForm<BasicSupplySettingResponse>();
  const { showSaveBtn } = useSystemConfigurationContext();

  const token = useDesignToken();
  const {
    data: supplyData,
    isLoading,
    reload: supplyDataReload,
  } = useQuery(basicSupplySettingGet());

  const onFinish: FormProps<BasicSupplySettingResponse>['onFinish'] = (
    values,
  ) => {
    if (!supplyData) {
      return;
    }

    const isSame = isSubset(supplyData, values);
    if (!isSame && supplyData?.id) {
      void net
        .fetch(
          basicSupplySettingUpdate({
            ...values,
            id: supplyData.id,
          }),
        )
        .then((res) => {
          if (res.code === 200) {
            msgSuccess('保存成功');
            void supplyDataReload();
          } else {
            form.resetFields();
          }
        });
    } else {
      msgInfo('请勿重复保存');
    }
  };
  return (
    <Flex className="h-full min-h-[300px] w-full" vertical>
      {!isLoading ? (
        <Form
          form={form}
          enableUnsavedWarning={false}
          onFinish={onFinish}
          initialValues={supplyData}
        >
          <Partition title={CLIENT_SETTING_TITLE}>
            <Flex>
              <Form.Item
                name="isDistributorSpecifyDelivery"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
              <Flex className="ml-xs pt-xxs">
                <Typography.Text>
                  {EFormItemText.HasAppointExpress}
                </Typography.Text>
                <Typography.Text
                  className="ml-xs"
                  style={{ color: token.colorTextDescription }}
                >
                  {EFormItemTextSpan.HasAppointExpressSpan}
                </Typography.Text>
              </Flex>
            </Flex>
            <Flex>
              <Form.Item
                name="isDistributorPushLowStock"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
              <Flex className="ml-xs pt-xxs">
                <Typography.Text>{EFormItemText.HasPushOrder}</Typography.Text>
                <Typography.Text
                  className="ml-xs"
                  style={{ color: token.colorTextDescription }}
                >
                  {EFormItemTextSpan.HasPushOrderSpan}
                </Typography.Text>
              </Flex>
            </Flex>
            <Flex>
              <Form.Item
                name="distributorPushSaleProhibitedOrder"
                valuePropName="checked"
                initialValue
              >
                <Switch />
              </Form.Item>
              <Flex className="ml-xs pt-xxs">
                <Typography.Text>允许分销商推送禁售平台订单</Typography.Text>
              </Flex>
            </Flex>
            {/* <Flex>
              <Form.Item
                name="canBuyWithoutDistributionPrice"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
              <Flex className="ml-xs pt-xxs">
                <Typography.Text>{EFormItemText.HasPlaceOrder}</Typography.Text>
                <Typography.Text
                  className="ml-xs"
                  style={{ color: token.colorTextDescription }}
                >
                  {EFormItemTextSpan.HasPlaceOrderSpan}
                </Typography.Text>
              </Flex>
            </Flex> */}
            <Flex vertical>
              <Typography.Text>未合作分销商的价格展示：</Typography.Text>
              <Form.Item
                name="uncooperativeUnavailablePriceType"
                className="mt-xs"
              >
                <Radio.Group>
                  <Radio value={EPriceDisplayOptions.DisplayRetailPrice}>
                    展示标准售价
                  </Radio>
                  <Radio
                    value={EPriceDisplayOptions.DisplayBaseDistributionPrice}
                  >
                    展示基础分销价
                  </Radio>
                  <Radio
                    value={EPriceDisplayOptions.HidePriceDisplayCooperation}
                  >
                    隐藏价格，显示为：合作后查看
                  </Radio>
                </Radio.Group>
              </Form.Item>
            </Flex>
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
      <FullSpin spinning={isLoading} />
    </Flex>
  );
}

export default SupplySetting;
