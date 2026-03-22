import { authIdsMap, globalAuthIdsMap } from '@/constants/authIds';
import { atom, useAtom } from 'jotai';
import { mapAuthIdsToBool } from '@/utils/menuList';
import { useUserInfo } from '@/store/system';
import { useCallback, useEffect } from 'react';

/** 初始化globalAuthCheckMap对象，默认权限为false */
const initGlobalAuthCheckMap = mapAuthIdsToBool(globalAuthIdsMap, []);
/** 初始化authCheckMap对象，默认权限为false */
const initAuthCheckMap = mapAuthIdsToBool(authIdsMap, []);

const authCheckMapAtom = atom<typeof initAuthCheckMap>(initAuthCheckMap);
const globalAuthCheckMapAtom = atom<typeof initGlobalAuthCheckMap>(
  initGlobalAuthCheckMap,
);

/**
 * 获取判断authId是否有权限的hook
 * 数据根据配置的authIdsMap做的转化，将id根据实际是否拥有权限转化成对应boolean值
 * 业务中直接使用
 * @author situ
 */
export const useAuthCheckMap = () => {
  const [authCheckMap, setAuthCheckMap] = useAtom(authCheckMapAtom);
  const [globalAuthCheckMap, setGlobalAuthCheckMap] = useAtom(
    globalAuthCheckMapAtom,
  );

  const userInfo = useUserInfo();
  const { globalResourceIds = '' } = userInfo ?? {};

  useEffect(() => {
    setGlobalAuthCheckMap(
      mapAuthIdsToBool(globalAuthIdsMap, globalResourceIds.split(',')),
    );
  }, [globalResourceIds, setGlobalAuthCheckMap]);

  const updateAuthIdsCheckMap = useCallback(
    (authIds: string[]) => {
      setAuthCheckMap(mapAuthIdsToBool(authIdsMap, authIds));
    },
    [setAuthCheckMap],
  );

  return {
    authCheckMap: {
      ...authCheckMap,
      ...globalAuthCheckMap,
    },
    setAuthCheckMap,
    updateAuthIdsCheckMap,
  };
};
