import {
  Modal,
  Flex,
  Typography,
  Row,
  Col,
  Button,
  GoodsImage,
} from '@slt/base-ui';
import type { TMProductByNameDTO } from '@slt/services';
import type { ReactNode } from 'react';

interface Props {
  data: TMProductByNameDTO;
  trigger?: ReactNode;
}

export const ProductDetail = (props: Props) => {
  const { data, trigger } = props;

  return (
    <Modal
      trigger={trigger}
      type="view"
      size="l"
      title="标品详情"
      footer={(onCancel) => <Button onClick={onCancel}>关闭</Button>}
    >
      <Flex gap={4} className="mb-xxs">
        <Typography.Text className="w-[80px] text-right text-description">
          产品图片
        </Typography.Text>
        <GoodsImage
          src={data.dataSchemaValueMap.image}
          width={64}
          height={64}
          className="object-cover"
        />
      </Flex>
      <Row className="w-full" gutter={[8, 4]}>
        {data.dataSchemaValueMap.fieldList.map((item) => (
          <Col key={item.id} span={12}>
            <Flex gap={4} className="w-full">
              <Typography.Text className="w-[80px] text-right text-description">
                {item.name}
              </Typography.Text>
              <Typography.Text
                ellipsis={{ tooltip: true }}
                className="w-0 flex-1"
              >
                {item.value.value}
              </Typography.Text>
            </Flex>
          </Col>
        ))}
      </Row>
    </Modal>
  );
};
