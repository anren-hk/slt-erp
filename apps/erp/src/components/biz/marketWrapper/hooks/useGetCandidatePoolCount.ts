import { useQuery } from '@slt/net-query';
import { bmsMarketGoodsCandidatePoolCount } from '@slt/services';

export const useGetCandidatePoolCount = () => {
  const { data, reload } = useQuery(bmsMarketGoodsCandidatePoolCount(), {
    queryOptions: {
      enabled: false,
    },
  });

  return { data, reload };
};
