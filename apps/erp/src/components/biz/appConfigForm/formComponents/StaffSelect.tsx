import { useAuthCheckMap } from '@/hooks/useAuthCheckMap';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { ApiSelect, Typography, type ApiSelectProps } from '@slt/base-ui';

/**
 * 公共员工选择组件
 * @author situ
 */
export const StaffSelect = (props: ApiSelectProps) => {
  const { openTab } = useOpenTab();
  const { authCheckMap } = useAuthCheckMap();

  return (
    <ApiSelect
      {...props}
      extraNode={
        authCheckMap.staffInfo.add ? (
          <Typography.Link
            onClick={() => openTab(routerMap.staffInfoAdd.route)}
          >
            新增
          </Typography.Link>
        ) : undefined
      }
    />
  );
};
