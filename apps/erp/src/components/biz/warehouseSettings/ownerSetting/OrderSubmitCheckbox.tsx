import { Checkbox, Flex, Form } from '@slt/base-ui';

export const OrderSubmitCheckbox = () => {
  return (
    <Flex vertical>
      {/* fix: https://zentao.shuliantong.cn/bug-view-9153.html */}
      {/* <Form.Item
        valuePropName="checked"
        name={['dockingConfig', 'submitOrderCheck', 'skuNotExist']}
        initialValue
        className="m-0"
      >
        <Checkbox>订单中商品在系统商品信息中不存在时拒绝接单</Checkbox>
      </Form.Item> */}
      <Form.Item
        valuePropName="checked"
        name={['dockingConfig', 'submitOrderCheck', 'underStock']}
        initialValue={false}
        className="m-0"
      >
        <Checkbox>订单中商品库存不足时拒绝接单</Checkbox>
      </Form.Item>
      <Form.Item
        valuePropName="checked"
        name={['dockingConfig', 'submitOrderCheck', 'afterSaleLackLogistics']}
        initialValue={false}
        className="m-0"
      >
        <Checkbox>售后单（退货和换货类型）缺少退货物流信息时拒绝接单</Checkbox>
      </Form.Item>
    </Flex>
  );
};
