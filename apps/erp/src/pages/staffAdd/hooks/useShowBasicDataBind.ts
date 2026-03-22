import { useUserInfo } from '@/store/system';
import { UserType } from '@slt/utils';
import { useHasBasicDataBindAuth } from './useHasBasicDataBindAuth';
import { useAuthCheckMap } from '@/hooks/useAuthCheckMap';

/**
 * 判断是否显示基础数据绑定菜单
 */
export const useShowBasicDataBind = (props: {
  pageType: 'add' | 'edit' | 'detail';
  loginOpen?: boolean;
}) => {
  const { pageType, loginOpen } = props;

  const userInfo = useUserInfo();

  const { hasBasicDataBindAuth } = useHasBasicDataBindAuth();

  const { authCheckMap } = useAuthCheckMap();

  // 分销商/供应商角色才显示
  // 新增时都展示
  // 编辑+设置登录信息权限+绑定数据权限
  const showBasicDataBind =
    [UserType.客户, UserType.供应商, UserType.两者皆是].includes(
      userInfo?.tenantType ?? UserType.供应商,
    ) &&
    (pageType === 'add' ||
      (pageType === 'edit' &&
        hasBasicDataBindAuth &&
        authCheckMap.staffInfo.setLoginOpen) ||
      (pageType === 'detail' && !!loginOpen && hasBasicDataBindAuth));

  return {
    showBasicDataBind,
  };
};
