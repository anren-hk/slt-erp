import { useQuery } from '@slt/net-query';
import type { HomepageContentZoneId } from '@slt/services';
import { bmsHomepageContentZone } from '@slt/services';

/**
 * 内容专区数据hook
 * 独家供应商、热销排行榜、爆品专区数据通过此hook数据获取
 */
export const useContentZoneData = (id: HomepageContentZoneId) => {
  const { data, isLoading } = useQuery(bmsHomepageContentZone({ id }));

  return { data, isLoading };
};
