import { authIdsMap } from '@/constants/authIds';
import { mapAuthIdsToBool } from '@/utils/menuList';
import { atom, useAtom } from 'jotai';
import { useCallback } from 'react';

/** 初始化authCheckMap对象，默认权限为false */
const initAuthCheckMap = mapAuthIdsToBool(authIdsMap, []);

const authCheckMapAtom = atom<typeof initAuthCheckMap>(initAuthCheckMap);

/**
 * 获取判断authId是否有权限的hook
 * 数据根据配置的authIdsMap做的转化，将id根据实际是否拥有权限转化成对应boolean值
 * 业务中直接使用
 * @author situ
 */
export const useAuthCheckMap = () => {
  const [authCheckMap, setAuthCheckMap] = useAtom(authCheckMapAtom);

  const updateAuthIdsCheckMap = useCallback(
    (authIds: string[]) => {
      setAuthCheckMap(mapAuthIdsToBool(authIdsMap, authIds));
    },
    [setAuthCheckMap],
  );

  return {
    authCheckMap,
    updateAuthIdsCheckMap,
  };
};
