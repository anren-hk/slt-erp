import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Modal,
  msgSuccess,
  type ModalRef,
  type TreeDataNodeWithParents,
  type TreeProps,
} from '@slt/base-ui';
import { useRoleTreeActions } from './hooks/useRoleTreeActions';
import { treeDataLoop } from '@slt/utils';
import { useFetchRoleAuth } from './hooks/useFetchRoleAuth';
import { useMutation } from '@slt/net-query';
import { roleManageSave } from '@slt/services';
import { updateParentIndeterminateStatus, useRolesAction } from '@features/biz';

export type RoleItem = {
  key: string;
  title: string;
  children: RoleItem[];
  showEdit?: boolean;
  showDelete?: boolean;
  admin?: boolean;
  normalAdmin?: boolean;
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

  const [editAuthData, setEditAuthData] = useState<any>();

  const treeRef = useRef<any>(null);

  const { roleAuthOriginData, loading, reload } = useFetchRoleAuth(
    selectedRole?.key,
  );

  const { mutate: roleManageSaveMutate } = useMutation(roleManageSave);

  const copyRoleModalRef = useRef<ModalRef>(null);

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

      setEditAuthData({
        functionAuth: functionAuthEcho,
        users: roleAuthOriginData.users ?? [],
      });
    }
  }, [roleAuthOriginData]);

  useEffect(() => {
    if (roles.length > 0) {
      // 如果有选中了，切在树数据内部就不set了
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
    treeDataLoop(editAuthData.functionAuth ?? [], (item) => {
      if (item?.checked || item?.indeterminate) {
        functionAuthIds.push(item.key);
      }
    });

    return roleManageSaveMutate({
      id: selectedRole?.key as string,
      resourceIds: functionAuthIds.join(','),
      userIds: editAuthData.users.map((u) => u.id).join(','),
    }).then((res) => {
      if (res.success) {
        msgSuccess('保存成功');
        reload();
        setDataChange(false);
      }
      return res;
    });
  }, [editAuthData, reload, roleManageSaveMutate, selectedRole?.key]);

  const setAuthState = useCallback(
    (authData: any[]) => {
      setEditAuthData((prev) => ({
        ...prev,
        functionAuth: authData,
      }));
    },
    [setEditAuthData],
  );

  const setUsers = useCallback(
    (users: any[]) => {
      setEditAuthData((prev) => ({
        ...prev,
        users,
      }));
    },
    [setEditAuthData],
  );

  return {
    roleAuthOriginData,
    treeRef,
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
    setUsers,
    setDataChange,
    handleCopyRoleClick,
    ...roleTreeActions,
  };
};
