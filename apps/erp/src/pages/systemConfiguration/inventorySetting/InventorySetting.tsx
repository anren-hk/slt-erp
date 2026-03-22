import {
  useDesignToken,
  Flex,
  Switch,
  Typography,
  Button,
  Form,
  Partition,
  FullSpin,
  msgSuccess,
  msgInfo,
  Checkbox,
  Row,
  Col,
  Condition,
} from '@slt/base-ui';
import {
  basicInventorySettingGet,
  basicInventorySettingUpdate,
  type BasicInventorySettingResponse,
} from '@slt/services';
import { useQuery } from '@slt/net-query';
import { net } from '@slt/net';
import {
  ALLOW_NEGATIVE_INVENTORY_SPAN,
  ALLOW_NEGATIVE_INVENTORY_SWITCH,
  INVENTORY_SETTING_TITLE,
} from '../constants';
import { useMemo } from 'react';
import { isSubset } from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';
import { createStyles } from 'antd-style';
import { useSystemConfigurationContext } from '../PageContext';

const { Text } = Typography;

function InventorySetting() {
  const { styles, cx } = useStyles();
  const [form] = Form.useForm<BasicInventorySettingResponse>();
  const { showSaveBtn } = useSystemConfigurationContext();
  const token = useDesignToken();
  const {
    data: inventoryData,
    isLoading,
    reload: inventoryDataReload,
  } = useQuery(basicInventorySettingGet());

  const formInitialValues = useMemo(() => {
    if (!inventoryData) {
      return inventoryData;
    }

    const values = {
      allowNegative: inventoryData.allowNegative,
      estimatedOutboundList: ['default'],
      allowExcessStorage: inventoryData.allowExcessStorage,
    };

    if (inventoryData.allowStockNoPay) {
      values.estimatedOutboundList.push('allowStockNoPay');
    }
    return values;
  }, [inventoryData]);

  const onFinish = (values: CommonRecord) => {
    if (!inventoryData || !formInitialValues) {
      return;
    }

    const isSame = isSubset(formInitialValues, values);
    if (isSame) {
      msgInfo('请勿重复保存');
      return;
    }

    const params = {
      allowNegative: values.allowNegative,
      allowStockNoPay: values.estimatedOutboundList.includes('allowStockNoPay'),
      allowExcessStorage: values.allowExcessStorage,
    };
    net.fetch(basicInventorySettingUpdate(params)).then((res) => {
      if (res.data) {
        msgSuccess('保存成功');
        inventoryDataReload();
      } else {
        form.resetFields();
      }
    });
  };
  return (
    <Flex className="h-full min-h-[300px] w-full" vertical>
      {formInitialValues && !isLoading ? (
        <Form
          form={form}
          enableUnsavedWarning={false}
          onFinish={onFinish}
          initialValues={formInitialValues}
        >
          <Partition title={INVENTORY_SETTING_TITLE}>
            <Flex>
              <Form.Item name="allowNegative" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Flex className="ml-xs pt-xxs">
                <Typography.Text>
                  {ALLOW_NEGATIVE_INVENTORY_SWITCH}
                </Typography.Text>
                <Typography.Text
                  className="ml-xs"
                  style={{ color: token.colorTextDescription }}
                >
                  {ALLOW_NEGATIVE_INVENTORY_SPAN}
                </Typography.Text>
              </Flex>
            </Flex>

            <Flex vertical className="h-[200px]">
              <Text>可销售库存配置:</Text>
              <Flex className="my-xs w-fit">
                <Text>可销售库存=当前库存数</Text>
                <Text className="mx-xs">-</Text>
                <Flex className={cx(styles.popover_list)}>
                  <Text>预计出库量</Text>
                  <Flex className="list_box" justify="center" align="center">
                    <Form.Item name="estimatedOutboundList">
                      <Checkbox.Group>
                        <Row className="h-full">
                          <Col span={12} className="py-xxs">
                            <Checkbox value="default" disabled>
                              已付款订单
                            </Checkbox>
                          </Col>
                          <Col span={12} className="py-xxs">
                            <Checkbox value="allowStockNoPay">
                              未付款订单
                            </Checkbox>
                          </Col>
                        </Row>
                      </Checkbox.Group>
                    </Form.Item>
                  </Flex>
                </Flex>
              </Flex>
            </Flex>
            <Flex>
              <Form.Item name="allowExcessStorage" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Flex className="ml-xs pt-xxs">
                <Typography.Text>允许调拨超额入库</Typography.Text>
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
      <FullSpin spinning={Boolean(!formInitialValues || isLoading)} />
    </Flex>
  );
}

export default InventorySetting;

const useStyles = createStyles(({ token, css }) => ({
  popover_list: css`
    position: relative;
    width: 60px;

    .list_box {
      box-sizing: border-box;
      width: 220px;
      padding: 10px;
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      top: 100%;
      margin-top: 10px;
      background-color: #fff;
      border-radius: 4px;
      filter: drop-shadow(0 0 16px rgba(0, 0, 0, 0.12));
      &::before {
        content: '';
        position: absolute;
        top: -8px;
        left: 50%;
        margin-left: -8px;
        border-left: 8px solid transparent;
        border-right: 8px solid transparent;
        border-bottom: 8px solid #fff;
      }
    }
  `,
}));
