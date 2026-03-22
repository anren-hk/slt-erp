import { Flex, Typography } from '@slt/base-ui';
import { GoodsCardList } from './GoodsCardList';

export const RecommendGoods = () => {
  return (
    <Flex vertical className="h-full w-full">
      <Typography.Title level={5}>为你推荐</Typography.Title>
      <GoodsCardList />
    </Flex>
  );
};
