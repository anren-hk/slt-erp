import { useCallback, useMemo } from 'react';
import {
  useDesignToken,
  Flex,
  Switch,
  Typography,
  Button,
  Form,
  type FormProps,
  Partition,
  FullSpin,
  msgSuccess,
  Condition,
} from '@slt/base-ui';
import { omsBusinessConfigGet, omsBusinessConfigUpdate } from '@slt/services';
import { useQuery } from '@slt/net-query';
import { net } from '@slt/net';
import { routerMap } from '@/router/routerMap';
import { OrderStrategyType } from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useSystemConfigurationContext } from '../PageContext';

type FormValuesDTO = {
  saleOrderAutoConfirm: number;
  antiConfirmNoAutoConfirm: number;
  /**开启按库存智能分仓 */
  inventoryIntelligenceWarehouseEnable: number;
};

/**订单设置 */
export const OrderSetting = () => {
  const [form] = Form.useForm<FormValuesDTO>();
  const { showSaveBtn } = useSystemConfigurationContext();
  const token = useDesignToken();
  const {
    data: orderSettingData,
    isLoading,
    reload,
  } = useQuery(omsBusinessConfigGet({ group: 1 }));

  const { openTab } = useOpenTab();

  const onFinish: FormProps['onFinish'] = useCallback(
    (values: FormValuesDTO) => {
      const {
        saleOrderAutoConfirm = 0,
        antiConfirmNoAutoConfirm = 0,
        inventoryIntelligenceWarehouseEnable = 0,
      } = values;
      void net
        .fetch(
          omsBusinessConfigUpdate({
            group: 1,
            saleOrderAutoConfirm: Number(saleOrderAutoConfirm),
            antiConfirmNoAutoConfirm: Number(antiConfirmNoAutoConfirm),
            inventoryIntelligenceWarehouseEnable: Number(
              inventoryIntelligenceWarehouseEnable,
            ),
          }),
        )
        .then((res) => {
          if (res.success) {
            msgSuccess('保存成功');
            void reload();
          }
        });
    },
    [reload],
  );

  const linkToOrderStrategy = useCallback(() => {
    openTab(routerMap.orderStrategy.route, {
      search: {
        activeKey: OrderStrategyType['智能审核策略'],
      },
    });
  }, [openTab]);

  const linkToSubWarehouseStrategy = useCallback(() => {
    openTab(routerMap.orderStrategy.route, {
      search: {
        activeKey: OrderStrategyType['智能分仓策略'],
      },
    });
  }, [openTab]);

  const initialValues = useMemo(() => {
    return {
      saleOrderAutoConfirm: Boolean(
        orderSettingData?.saleOrderAutoConfirm || 0,
      ),
      antiConfirmNoAutoConfirm: Boolean(
        orderSettingData?.antiConfirmNoAutoConfirm || 0,
      ),
      inventoryIntelligenceWarehouseEnable: Boolean(
        orderSettingData?.inventoryIntelligenceWarehouseEnable || 0,
      ),
    };
  }, [orderSettingData]);

  return (
    <Flex className="h-full min-h-[300px] w-full" vertical>
      {orderSettingData && !isLoading ? (
        <Form
          form={form}
          enableUnsavedWarning={false}
          onFinish={onFinish}
          initialValues={initialValues}
        >
          <Partition title="订单设置">
            <Flex>
              <Form.Item name="saleOrderAutoConfirm" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Flex className="ml-xs pt-xxs">
                <Typography.Text>自动审核</Typography.Text>
                <Typography.Text
                  className="ml-xs"
                  style={{ color: token.colorTextDescription }}
                >
                  开启后，系统会自动审核命中
                  <Typography.Link onClick={linkToOrderStrategy}>
                    智能审核策略
                  </Typography.Link>
                  的订单
                </Typography.Text>
              </Flex>
            </Flex>
            <Flex>
              <Form.Item
                name="antiConfirmNoAutoConfirm"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
              <Flex className="ml-xs pt-xxs">
                <Typography.Text>手工反审核后不再触发自动审核</Typography.Text>
                <Typography.Text
                  className="ml-xs"
                  style={{ color: token.colorTextDescription }}
                >
                  开启后，手工反审核过的订单不会执行自动审核
                </Typography.Text>
              </Flex>
            </Flex>
          </Partition>
          <Partition title="物流和仓库">
            <Flex>
              <Form.Item
                name="inventoryIntelligenceWarehouseEnable"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
              <Flex className="ml-xs pt-xxs">
                <Typography.Text>开启按库存智能分仓</Typography.Text>
                <Typography.Text
                  className="ml-xs"
                  style={{ color: token.colorTextDescription }}
                >
                  开启后，原有智能分仓策略失效，需要在
                  <Typography.Link onClick={linkToSubWarehouseStrategy}>
                    订单配置
                  </Typography.Link>
                  中重新新建按库存分仓策略
                </Typography.Text>
              </Flex>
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
      <FullSpin spinning={Boolean(!orderSettingData || isLoading)} />
    </Flex>
  );
};
