import {
  updateParentIndeterminateStatus,
  useRolesAction,
  type RoleListResourceDTOWithStatus,
} from '@features/biz';
import {
  Modal,
  msgSuccess,
  type ModalRef,
  type TreeDataNodeWithParents,
  type TreeProps,
} from '@slt/base-ui';
import type { OperationLogModalRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { roleManageSave, type RoleListUserDTO } from '@slt/services';
import { treeDataLoop } from '@slt/utils';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFetchRoleAuth } from './hooks/useFetchRoleAuth';
import { useRoleTreeActions } from './hooks/useRoleTreeActions';

export type RoleItem = {
  key: string;
  title: string;
  showEdit: boolean;
  showDelete: boolean;
  admin: boolean;
  normalAdmin: boolean;
};

export type RoleAuthEditData = {
  functionAuth: RoleListResourceDTOWithStatus[];
  globalAuth: string[];
  users: RoleListUserDTO[];
};

export const useRolesManagement = () => {
  const {
    roles,
    isLoading,
    rolesReload,
    roleAdd,
    roleCopy,
    roleUpdate,
    roleSort,
    roleDelete,
  } = useRolesAction();

  // 左侧角色树相关操作
  const roleTreeActions = useRoleTreeActions({
    roles,
    roleAdd,
    roleCopy,
    roleUpdate,
    roleSort,
    roleDelete,
    rolesReload,
  });

  const [selectedRole, setSelectedRole] = useState<RoleItem | undefined>();

  const [currentEditNode, setCurrentEditNode] = useState<
    TreeDataNodeWithParents | undefined
  >();

  const [dataChange, setDataChange] = useState(false);

  const [editAuthData, setEditAuthData] = useState<
    RoleAuthEditData | undefined
  >(undefined);

  const treeRef = useRef<any>(null);

  const { roleAuthOriginData, loading, reload } = useFetchRoleAuth(
    selectedRole?.key,
  );

  const { mutate: roleManageSaveMutate } = useMutation(roleManageSave);

  const logModalRef = useRef<OperationLogModalRef>(null);
  const copyRoleModalRef = useRef<ModalRef>(null);

  const handleShowLogClick = useCallback(
    (
      e: React.MouseEvent<HTMLElement, MouseEvent>,
      node: TreeDataNodeWithParents,
    ) => {
      e.preventDefault();
      e.stopPropagation();
      setCurrentEditNode(node);
      logModalRef.current?.showModal();
    },
    [setCurrentEditNode],
  );

  const handleCopyRoleClick = useCallback(
    (
      e: React.MouseEvent<HTMLElement, MouseEvent>,
      node: TreeDataNodeWithParents,
    ) => {
      e.preventDefault();
      e.stopPropagation();
      setCurrentEditNode(node);
      copyRoleModalRef.current?.onOpen();
    },
    [setCurrentEditNode],
  );

  useEffect(() => {
    if (roleAuthOriginData) {
      // 有值，或者值变化的时候，初始化编辑数据
      const functionAuthEcho = updateParentIndeterminateStatus(
        roleAuthOriginData.functionAuth ?? [],
        true,
      );

      const globalAuthEcho =
        roleAuthOriginData.globalAuth
          ?.filter((i) => i.permission)
          .map((i) => i.id) ?? [];

      setEditAuthData({
        functionAuth: functionAuthEcho,
        globalAuth: globalAuthEcho,
        users: roleAuthOriginData.users ?? [],
      });
    }
  }, [roleAuthOriginData]);

  useEffect(() => {
    if (roles.length > 0) {
      // 如果有选中了，且在树数据内部就不set了
      let selectedExists = false;
      if (selectedRole) {
        treeDataLoop(roles, (node) => {
          if (node.key === selectedRole.key) {
            selectedExists = true;
          }
        });
      }

      if (!selectedExists) {
        treeRef.current?.setCurrentSelectNodes([roles[0]]);
        setSelectedRole(roles[0]);
      }
    }
  }, [roles, selectedRole, setSelectedRole]);

  const handleTreeNodeSelect: TreeProps['onSelect'] = (selectedKeys, info) => {
    if (dataChange) {
      Modal.confirm({
        title: '提示',
        content: '有内容未保存，确认切换角色吗？',
        onOk: () => {
          setSelectedRole(info.node);
          setDataChange(false);
        },
      });
    } else {
      setSelectedRole(info.node);
    }
  };

  const handleSave = useCallback(async () => {
    const functionAuthIds: string[] = [];
    treeDataLoop(editAuthData?.functionAuth ?? [], (item) => {
      if (item?.checked || item?.indeterminate) {
        functionAuthIds.push(item.key);
      }
    });

    return roleManageSaveMutate({
      id: selectedRole?.key as string,
      resourceIds: functionAuthIds.join(','),
      globalResourceIds: editAuthData?.globalAuth?.join(','),
      userIds: editAuthData?.users?.map((u) => u.id).join(',') ?? '',
    }).then((res) => {
      if (res.success) {
        msgSuccess('保存成功');
        void reload();
        setDataChange(false);
      }
      return res;
    });
  }, [editAuthData, reload, roleManageSaveMutate, selectedRole?.key]);

  const setAuthState = useCallback(
    (authData: RoleListResourceDTOWithStatus[]) => {
      setEditAuthData((prev) =>
        prev
          ? {
              ...prev,
              functionAuth: authData,
            }
          : undefined,
      );
    },
    [setEditAuthData],
  );

  const setCheckedList = useCallback(
    (checkList: string[]) => {
      setEditAuthData((prev) =>
        prev
          ? {
              ...prev,
              globalAuth: checkList,
            }
          : undefined,
      );
    },
    [setEditAuthData],
  );

  const setUsers = useCallback(
    (users: RoleListUserDTO[]) => {
      setEditAuthData((prev) =>
        prev
          ? {
              ...prev,
              users,
            }
          : undefined,
      );
    },
    [setEditAuthData],
  );

  return {
    roleAuthOriginData,
    treeRef,
    logModalRef,
    copyRoleModalRef,
    roles,
    rolesFetchLoading: isLoading,
    selectedRole,
    editAuthData,
    fetchAuthDataLoading: loading,
    currentEditNode,
    setCurrentEditNode,
    setEditAuthData,
    originDataReload: reload,
    rolesReload,
    handleTreeNodeSelect,
    handleSave,
    setAuthState,
    setCheckedList,
    setUsers,
    setDataChange,
    handleShowLogClick,
    handleCopyRoleClick,
    ...roleTreeActions,
  };
};
