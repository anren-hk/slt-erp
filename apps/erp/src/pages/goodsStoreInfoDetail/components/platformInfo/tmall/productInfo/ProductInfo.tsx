import { Flex, InfoCircleOutlined, Typography } from '@slt/base-ui';
import type { TMProductByNameDTO } from '@slt/services';
import { ProductItem } from './ProductItem';

interface Props {
  value?: TMProductByNameDTO[];
  onBack: () => void;
}

export const ProductInfo = (props: Props) => {
  const { value = [], onBack } = props;

  return (
    <Flex gap={8} vertical>
      <Flex gap={4} className="bg-fill-secondary px-xs py-xxs">
        <InfoCircleOutlined className="text-warning" />
        <Typography.Text>
          请确认已选产品型号正确，后续若该型号属性数据发生变化，平台将自动更新到最新数据；若您认为信息有误可通过纠错功能反馈，请知悉
        </Typography.Text>
      </Flex>
      <Flex vertical gap={12}>
        {value.map((item, index) => (
          <ProductItem
            key={item.dataSchemaValueMap.spuId}
            data={item}
            extra={
              index === 0 ? (
                <Typography.Link onClick={onBack}>编辑</Typography.Link>
              ) : undefined
            }
          />
        ))}
      </Flex>
    </Flex>
  );
};
