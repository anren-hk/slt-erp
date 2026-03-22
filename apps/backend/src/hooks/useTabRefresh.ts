import { useCallback, useEffect } from 'react';
import { useActions, useGlobalTabConfig } from '@/store/system';

type Props = {
  refreshFunc?: () => void;
};

/**处理tab页刷新 */
export const useTabRefresh = (props: Props) => {
  const { refreshFunc } = props;
  const { updateGlobalActiveTabAttr } = useActions();
  const currentTab = useGlobalTabConfig();
  const refresh = currentTab?.refresh;

  const handleRefresh = useCallback(() => {
    if (refresh) {
      refreshFunc?.();
      updateGlobalActiveTabAttr({ refresh: false });
    }
  }, [refresh, refreshFunc, updateGlobalActiveTabAttr]);

  useEffect(() => {
    handleRefresh();
  }, [handleRefresh, refresh]);
};
