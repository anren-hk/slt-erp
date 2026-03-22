import { useQuery } from '@slt/net-query';
import { bmsMarketGoodsSpuSearchBoxNameRecommend } from '@slt/services';
import { useDebounce } from 'ahooks';

export const useRecommendList = (props: { keyword: string }) => {
  // debounce 一下输入框的值
  const debouncedValue = useDebounce(props.keyword, { wait: 500 });

  const { data = [], isLoading } = useQuery(
    bmsMarketGoodsSpuSearchBoxNameRecommend({ keyword: debouncedValue }),
    {
      queryOptions: {
        enabled: !!props.keyword,
      },
    },
  );

  return { data: !debouncedValue ? [] : data, isLoading };
};
