import { useCallback, useEffect, useMemo, useState } from 'react';
import { msgWarn } from '@slt/base-ui';
import { cloneDeep } from 'lodash-es';
import { treeDataLoop } from '@slt/utils';
import {
  findNodePathByKey,
  findNodePathBySearchText,
  getCheckAllStatus,
  updateParentIndeterminateStatus,
  type RoleListResourceDTOWithStatus,
} from './utils';

type RoleFunctionAuthProps = {
  authState?: RoleListResourceDTOWithStatus[];
  onChange?: (authData: RoleListResourceDTOWithStatus[]) => void;
  setAuthState: (authState: RoleListResourceDTOWithStatus[]) => void;
  setDataChange: (change: boolean) => void;
};

export const useRoleFunctionAuth = (props: RoleFunctionAuthProps) => {
  const { authState = [], onChange, setAuthState, setDataChange } = props;

  const [searchInput, setSearchInput] = useState<string>();

  const [currentSelectedMenu, setCurrentSelectedMenu] = useState<{
    first?: RoleListResourceDTOWithStatus;
    second?: RoleListResourceDTOWithStatus;
  }>({
    first: undefined,
    second: undefined,
  });

  useEffect(() => {
    if (authState?.length > 0 && !currentSelectedMenu.first) {
      setCurrentSelectedMenu({
        first: authState?.[0],
        second: authState?.[0]?.children?.[0],
      });
    }
  }, [authState, currentSelectedMenu.first]);

  // isCheckAll: 是否全选
  const { isCheckAll, indeterminate } = useMemo(() => {
    return getCheckAllStatus(authState);
  }, [authState]);

  const { secondMenus, thirdMenus } = useMemo(() => {
    if (
      authState?.length === 0 ||
      (!currentSelectedMenu.first && !currentSelectedMenu.second)
    ) {
      return { secondMenus: [], thirdMenus: [] };
    }

    const secondList =
      authState?.filter(
        (item) => item.key === currentSelectedMenu.first?.key,
      )?.[0]?.children ?? [];
    const thirdList =
      secondList.filter(
        (item) => item.key === currentSelectedMenu.second?.key,
      )?.[0]?.children ?? [];

    return { secondMenus: secondList, thirdMenus: thirdList };
  }, [authState, currentSelectedMenu]);

  const handleSearchAuth = useCallback(() => {
    // 遍历匹配，title中有匹配到search的，则选中
    // 遍历数据，找出匹配到的首个item，并返回路径数据
    if (!searchInput?.trim()) {
      return;
    }

    const paths = findNodePathBySearchText(authState, searchInput);

    if (paths.length === 0) {
      msgWarn('未查询到相应权限');
      return;
    }

    // 查找当前选中菜单在搜索结果中的索引
    const currentIndex = paths.findIndex(
      (path) =>
        path[0].key === currentSelectedMenu.first?.key &&
        (path[1]?.key === currentSelectedMenu.second?.key ||
          path[0].children[0].key === currentSelectedMenu.second?.key),
    );

    // 确定要选中的路径
    let targetPath;
    if (currentIndex === -1) {
      // 当前选中项不在搜索结果中，选择第一条
      targetPath = paths[0];
    } else if (currentIndex + 1 < paths.length) {
      // 当前选中项在搜索结果中且不是最后一条，选择下一条
      targetPath = paths[currentIndex + 1];
    } else {
      // 当前选中项是最后一条，回到第一条
      targetPath = paths[0];
    }

    // 更新选中菜单
    setCurrentSelectedMenu({
      first: targetPath[0],
      second: targetPath[1] || targetPath[0].children[0],
    });
  }, [authState, currentSelectedMenu, searchInput]);

  const handleFirstClick = (firstMenu: RoleListResourceDTOWithStatus) => {
    setCurrentSelectedMenu((prev) => ({
      ...prev,
      first: firstMenu,
      second: firstMenu?.children?.[0],
    }));
  };

  const handleSecondClick = (secondMenu: RoleListResourceDTOWithStatus) => {
    setCurrentSelectedMenu((prev) => ({
      ...prev,
      second: secondMenu,
    }));
  };

  const handleCheck = useCallback(
    ({
      checked,
      target,
      isAll,
    }: {
      checked: boolean;
      target?: RoleListResourceDTOWithStatus;
      isAll?: boolean;
    }) => {
      const newAuthState = cloneDeep(authState);

      // 所有需要变更状态的key，父节点会影响子节点
      const editKeys: string[] = [];
      if (target) {
        editKeys.push(target.key);
        const path = findNodePathByKey(newAuthState, target.key);
        // 当点击check功能权限checkbox，且当前三级菜单有scan标识，则处理查看权限的联动交互
        if (target?.extra?.type === 3 && path[2]?.extra?.scan) {
          if (checked) {
            // 勾选其他权限，自动勾选查看权限
            editKeys.push(path[2].children[0].key);
          }
          if (!target?.extra?.sort && !checked) {
            // 取消查看权限，等于取消三级菜单整个
            editKeys.push(path[2].key);
          }
        }
      }

      // 改变选中状态
      treeDataLoop(newAuthState, (item) => {
        // 父节点影响子节点
        if (editKeys.includes(item.key) && item.children?.length > 0) {
          treeDataLoop(item.children, (child) => {
            editKeys.push(child.key);
          });
        }

        if (isAll) {
          item.checked = checked;
        } else if (editKeys.includes(item.key)) {
          item.checked = checked;
        }
      });

      // 根据最新的选中状态，判断当前级(父级)的半选、选中状态
      const processedAuthSource = updateParentIndeterminateStatus(newAuthState);
      onChange?.(processedAuthSource);
      setAuthState(processedAuthSource);
      setDataChange(true);
    },
    [authState, onChange, setAuthState, setDataChange],
  );

  return {
    searchInput,
    authState,
    currentSelectedMenu,
    secondMenus,
    thirdMenus,
    isCheckAll,
    indeterminate,
    setSearchInput,
    handleSearchAuth,
    handleFirstClick,
    handleSecondClick,
    handleCheck,
  };
};
