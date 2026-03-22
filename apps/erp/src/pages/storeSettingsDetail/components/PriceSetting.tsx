import { Flex, Form, Radio, Typography } from '@slt/base-ui';

export const PriceSetting = () => {
  return (
    <Flex vertical>
      <Flex gap={8}>
        <Typography.Text className="leading-8">价格取值</Typography.Text>
        <Form.Item
          name="priceRoundOff"
          initialValue={1}
          style={{ marginBottom: 0 }}
        >
          <Radio.Group
            options={[
              {
                label: '保留小数',
                value: 1,
              },
              {
                label: '四舍五入取整',
                value: 2,
              },
            ]}
          />
        </Form.Item>
      </Flex>
      <Form.Item
        noStyle
        shouldUpdate={(prevValues, currentValues) =>
          prevValues.priceRoundOff !== currentValues.priceRoundOff
        }
      >
        {({ getFieldValue }) => {
          const priceRoundOff = getFieldValue('priceRoundOff');

          return priceRoundOff === 1 ? (
            <Flex gap={8}>
              <Typography.Text className="leading-8">小数位数</Typography.Text>
              <Form.Item
                name="priceDecimalPlaces"
                initialValue={2}
                style={{ marginBottom: 0 }}
              >
                <Radio.Group
                  options={[
                    {
                      label: '保留1位小数',
                      value: 1,
                    },
                    {
                      label: '保留2位小数',
                      value: 2,
                    },
                  ]}
                />
              </Form.Item>
            </Flex>
          ) : null;
        }}
      </Form.Item>
    </Flex>
  );
};
