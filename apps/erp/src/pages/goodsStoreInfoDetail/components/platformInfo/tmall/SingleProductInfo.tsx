import { Col, Flex, Form, Row, Typography } from '@slt/base-ui';
import { type TMProductByNameDTO } from '@slt/services';

export const SingleProductInfo = () => {
  const form = Form.useFormInstance();

  const productList = form.getFieldValue('productList')?.[0] as
    | TMProductByNameDTO
    | undefined;

  const { fieldList = [] } = productList?.dataSchemaValueMap ?? {};

  return (
    <Flex vertical gap={12}>
      <Typography.Text className="w-[100px] text-right">
        标品信息
      </Typography.Text>
      {fieldList.length ? (
        <Flex
          vertical
          className="my-sm ml-[84px] mr-[28px] bg-fill-quaternary p-sm"
        >
          <Row gutter={[8, 8]}>
            {fieldList.map((item) => {
              return (
                <Col span={12}>
                  <Flex gap={8} className="w-full">
                    <Flex
                      gap={2}
                      justify="end"
                      align="center"
                      className="inline-flex w-[100px]"
                    >
                      <Typography.Text className="relative top-[2px] leading-none text-red-6">
                        *
                      </Typography.Text>
                      <Typography.Text className="text-description">
                        {item.name}
                      </Typography.Text>
                    </Flex>
                    <Typography.Text
                      ellipsis={{ tooltip: true }}
                      className="w-0 flex-1"
                    >
                      {item.value.value}
                    </Typography.Text>
                  </Flex>
                </Col>
              );
            })}
          </Row>
        </Flex>
      ) : null}
    </Flex>
  );
};
