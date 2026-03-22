import { useQuery } from '@slt/net-query';
import { basicCommonPlatformList } from '@slt/services';

export enum PlatformBizType {
  DataComplete = 1,
  SalePlatform = 2,
}

/** 获取所有平台 */
export const usePlatformList = (params?: { type?: PlatformBizType }) => {
  const { data = [], reload } = useQuery(basicCommonPlatformList(params));
  return { data, reload };
};

/** 获取资料完善平台列表数据 */
export const useDataCompletePlatformList = () => {
  const { data, reload } = usePlatformList({
    type: PlatformBizType.DataComplete,
  });
  return { data, reload };
};

/** 获取可售、禁售平台列表数据 */
export const useSalePlatformList = () => {
  const { data, reload } = usePlatformList({
    type: PlatformBizType.SalePlatform,
  });
  return { data, reload };
};
