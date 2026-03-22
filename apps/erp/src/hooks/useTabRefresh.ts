import { useCallback, useEffect } from 'react';
import { useActions, useGlobalTabConfig } from '@/store/system';

type Props = {
  refreshFunc?: () => void;
};

/**处理tab页刷新 */
export const useTabRefresh = (props: Props) => {
  const { refreshFunc } = props;
  const { updateGlobalTabAttrById } = useActions();
  const currentTab = useGlobalTabConfig();
  const { refresh, id = '' } = currentTab || {};

  const handleRefresh = useCallback(() => {
    if (refresh) {
      refreshFunc?.();
      updateGlobalTabAttrById(id, { refresh: false });
    }
    // refreshFunc依赖会导致重复执行
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh, updateGlobalTabAttrById, id]);

  useEffect(() => {
    handleRefresh();
  }, [refresh, handleRefresh]);
};
