import {
  ExceptionInputSelectModal,
  OrderTagsInputSelectModal,
  STRATEGY_MAX_WEIGHT,
} from '@/components/biz';
import {
  Button,
  Checkbox,
  Condition,
  Flex,
  Form,
  InputNumber,
  Partition,
  Spin,
  Switch,
  Typography,
  inputNumberProps,
} from '@slt/base-ui';
import { useMergeRuleForm } from './useMergeRuleForm';
import { useOrderStrategyScreenContext } from '../../PageContext';

/**
 * @name 合并规则
 */
export const MergeRuleForm = () => {
  const { form, loading, spinning, handleSubmit, handleFinish } =
    useMergeRuleForm();
  const mergeWeight = Form.useWatch('mergeWeight', form);
  const { isOperate } = useOrderStrategyScreenContext();

  return (
    <div className="h-full bg-white">
      <Spin spinning={spinning}>
        <Form
          enableUnsavedWarning={false}
          form={form}
          requiredMark={false}
          onFinish={handleFinish}
        >
          <Flex align="center" gap={8} className="pl-sm">
            <Form.Item
              label="订单智能合并"
              name="enable"
              className="mb-0"
              valuePropName="checked"
              initialValue={false}
            >
              <Switch />
            </Form.Item>
            <Typography.Text type="secondary">
              相同收件人（姓名、手机号、地址相同）、店铺、仓库的多个订单自动合并
            </Typography.Text>
          </Flex>
          <Partition title="合并规则">
            <Form.Item
              name="continueMerge"
              className="mb-0"
              valuePropName="checked"
              initialValue
            >
              <Checkbox>已合并的订单允许继续合并</Checkbox>
            </Form.Item>
            <Form.Item
              name="splitContinueMerge"
              className="mb-0"
              valuePropName="checked"
              initialValue
            >
              <Checkbox>已拆分的订单允许继续合并</Checkbox>
            </Form.Item>
            <Form.Item
              name="canMergeDifferentLogisticsCompanyWaybill"
              className="mb-0"
              valuePropName="checked"
              initialValue
            >
              <Checkbox>物流公司和物流单号不同时允许合并</Checkbox>
            </Form.Item>
            <Form.Item
              name="canMergeShipping"
              className="mb-0"
              valuePropName="checked"
              initialValue={false}
            >
              <Checkbox>
                发货中的订单允许合并（仅限未打印的发货中订单）
              </Checkbox>
            </Form.Item>
            <Form.Item
              name="canMergeChangeReissue"
              className="mb-0"
              valuePropName="checked"
              initialValue
            >
              <Checkbox>换货订单和补发订单允许合并</Checkbox>
            </Form.Item>
            <Flex align="center" className="mb-xs">
              <Form.Item
                name="mergeWeight"
                className="mb-0"
                valuePropName="checked"
                initialValue={false}
              >
                <Checkbox>限制重量</Checkbox>
              </Form.Item>
              <Form.Item
                label="合并后订单重量不超过"
                name="maxWeight"
                className="mb-0"
                rules={[{ required: !!mergeWeight, message: '请输入限制重量' }]}
              >
                <InputNumber
                  min={0}
                  max={STRATEGY_MAX_WEIGHT}
                  placeholder="请输入"
                  {...inputNumberProps.fourDecimalsWeight}
                />
              </Form.Item>
              <span className="ml-xs">kg</span>
            </Flex>
            <Form.Item
              label="允许合并异常"
              name="exceptionInclude"
              className="mb-xs"
            >
              <ExceptionInputSelectModal
                selectType="checkbox"
                wrapperClassName="w-[360px]"
              />
            </Form.Item>
            <Form.Item label="排除订单标签" name="tagExcludeList">
              <OrderTagsInputSelectModal
                wrapperClassName="w-[360px]"
                addBtnText="确定"
              />
            </Form.Item>
          </Partition>
          <Condition visible={isOperate}>
            <Flex className="ml-sm">
              <Button
                color="primary"
                variant="solid"
                loading={loading}
                onClick={handleSubmit}
              >
                保存
              </Button>
            </Flex>
          </Condition>
        </Form>
      </Spin>
    </div>
  );
};
