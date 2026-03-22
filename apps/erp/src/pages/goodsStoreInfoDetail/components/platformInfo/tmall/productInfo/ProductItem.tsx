import { Col, DownOutlined, Flex, Row, Typography } from '@slt/base-ui';
import type { TMProductByNameDTO } from '@slt/services';
import { getValueByProductInfo, TmallProductInfo } from '../utils';
import { useMemo, useState, type ReactNode } from 'react';

interface Props {
  data: TMProductByNameDTO;
  extra?: ReactNode;
}

export const ProductItem = (props: Props) => {
  const { data, extra } = props;
  const { title, spuId, fieldList } = data.dataSchemaValueMap;

  const [expand, setExpand] = useState(false);

  const items = useMemo(() => {
    const targetFields = fieldList
      .filter((item) =>
        ([TmallProductInfo.ISBN, TmallProductInfo.书名] as string[]).includes(
          item.id,
        ),
      )
      .map((item) => ({
        value: item.value.value,
        label: item.name,
      }));

    const otherFields = fieldList
      .filter(
        (item) =>
          !(
            [TmallProductInfo.ISBN, TmallProductInfo.书名] as string[]
          ).includes(item.id),
      )
      .map((item) => ({
        value: item.value.value,
        label: item.name,
      }));

    return [
      {
        value: spuId,
        label: 'SPUID',
      },
      ...targetFields,
      ...otherFields,
    ];
  }, [fieldList, spuId]);

  const url = `https://spu.taobao.com/product/spuDetail.htm?hasWrapper=1&providerId=0&spu_id=${spuId}&redirectFrom=spuBatchCorrection`;

  return (
    <Flex vertical gap={8}>
      <Flex justify="space-between">
        <Flex
          align="center"
          gap={8}
          className="cursor-pointer rounded-sm border border-solid border-primary px-xs py-xxs text-primary"
          onClick={() => setExpand(!expand)}
        >
          <Typography.Text className="text-primary">
            {getValueByProductInfo(data, TmallProductInfo.ISBN)} {title}
          </Typography.Text>
          <DownOutlined rotate={expand ? 180 : 0} />
        </Flex>
        {extra}
      </Flex>
      <Flex className="relative w-full bg-fill-secondary px-sm py-xs">
        <Row className="w-full" gutter={[8, 4]}>
          {items.slice(0, expand ? items.length : 3).map((item, index) => (
            <Col
              key={item.value}
              span={6}
              // 留出信息纠正的位置
              style={index === 3 ? { paddingRight: 50 } : {}}
            >
              <Flex className="w-full">
                <Typography.Text className="w-[80px] text-right text-description">
                  {item.label}：
                </Typography.Text>
                <Typography.Text
                  ellipsis={{ tooltip: true }}
                  className="w-0 flex-1"
                >
                  {item.value}
                </Typography.Text>
              </Flex>
            </Col>
          ))}
        </Row>
        <Flex className="absolute right-sm top-xs">
          <Typography.Link href={url} target="_blank">
            信息纠正
          </Typography.Link>
        </Flex>
      </Flex>
    </Flex>
  );
};
