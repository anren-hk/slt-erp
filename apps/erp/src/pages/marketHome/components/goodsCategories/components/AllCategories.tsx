import { Flex } from '@slt/base-ui';
import { SingleCategoriesGroup } from './SingleCategoriesGroup';
import type { CategoryQueryTreeDTO } from '@slt/services';

type Props = {
  data: CategoryQueryTreeDTO[];
};

export const AllCategories = (props: Props) => {
  const { data } = props;

  // 将数据对半分
  const splitIndex = Math.round(data.length / 2);
  const leftData = data.slice(0, splitIndex);
  const rightData = data.slice(splitIndex);

  return (
    <Flex gap={64} style={{ fontSize: 14, maxHeight: 800, overflow: 'auto' }}>
      <Flex gap={24} vertical className="w-[342px]">
        {leftData.map((item) => (
          <SingleCategoriesGroup data={item} key={item.key} />
        ))}
      </Flex>
      <Flex gap={24} vertical className="w-[342px]">
        {rightData.map((item) => (
          <SingleCategoriesGroup data={item} key={item.key} />
        ))}
      </Flex>
    </Flex>
  );
};
