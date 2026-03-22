import { useCallback, useMemo } from 'react';
import { useAppContext } from '../provider/BizAppProvider';

/**
 * 权限id配置
 * 1. 配置authId: string值，则默认做隐藏处理，组件渲染为null
 * 2. 配置authId: { authId: string, authType: 'disabled' | 'hidden' }
 *
 *    则根据authType值做不同的处理
 */
export type AuthId =
  | string
  | {
      authId: string;
      authType: 'disabled' | 'hidden' | 'text';
      tip?: string;
    };

type Props = {
  authId?: AuthId;
  disabled?: boolean;
};

export const getAuthProps = (props: Props & { authIds: string[] }) => {
  const { authId, authIds, disabled } = props;
  const authIdStr =
    typeof authId === 'string' ? authId : (authId?.authId ?? '');

  const tip =
    typeof authId === 'object' && authId.tip
      ? authId.tip
      : '您没有权限操作，请联系管理员开通';

  // 没传authId不处理
  if (authId === undefined || !authIdStr || authIds.length === 0) {
    return {
      disabled,
      hasAuth: true,
      hidden: false,
    };
  }

  const hasAuth = authIds.includes(authIdStr);
  // 有权限则判断disabled，没权限直接disabled true
  const authDisabled = hasAuth ? !!disabled : true;

  let authHidden = !hasAuth;
  if (typeof authId === 'object' && authId.authType === 'disabled') {
    authHidden = false;
  }

  // 业务中使用的时候，优先判断hidden，处理渲染，在判断disabled
  return {
    disabled: authDisabled,
    hasAuth,
    hidden: authHidden,
    authType: typeof authId === 'object' ? authId?.authType : undefined,
    tip,
  };
};

/**
 * 权限处理hook
 *
 * 方便业务中需要手动处理auth判断的情况
 * @author situ
 */
export const useAuthProps = (props: Props) => {
  const { authId, disabled = false } = props;

  const { authIds = [] } = useAppContext();
  const authProps = useMemo(() => {
    return getAuthProps({ authId, authIds, disabled });
  }, [authId, authIds, disabled]);

  return authProps;
};

/**
 * 业务中直接使用hooks，使用 hasAuth 获取到权限
 */
export const useAuthCheck = () => {
  const { authIds = [] } = useAppContext();

  const checkAuth = useCallback(
    (authId: string) => {
      return getAuthProps({ authId, authIds }).hasAuth;
    },
    [authIds],
  );

  return { checkAuth };
};
