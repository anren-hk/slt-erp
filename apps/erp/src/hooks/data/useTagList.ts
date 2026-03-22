import { useQuery } from '@slt/net-query';
import { basicTagListEnable, BasicTagType } from '@slt/services';

export const useTagList = (
  tagType: BasicTagType = BasicTagType['官方标签'],
) => {
  const { data } = useQuery(
    basicTagListEnable({
      tagType,
    }),
  );

  return data;
};
