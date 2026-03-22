import {
  Alert,
  Button,
  Condition,
  CopyOutlined,
  FileTextOutlined,
  Flex,
  FullSpin,
  Tabs,
  Tooltip,
  Tree,
  type TreeDataNodeWithParents,
} from '@slt/base-ui';
import { RoleUsers } from './components/roleUsers/RoleUsers';
import { useRolesManagement } from './RolesManagement.biz';
import { useStyles } from './RolesManagement.styles';
import { RoleGlobalAuth } from './components/roleGlobalAuth/RoleGlobalAuth';
import { authIdsMap } from '@/constants/authIds';
import { routerMap } from '@/router/routerMap';
import { CopyRole, RoleFunctionAuth } from '@features/biz';
import { OperationLogModal } from '@slt/biz-ui';
import { SystemLogType } from '@slt/utils';
import { useCallback } from 'react';

const RolesManagement = () => {
  const { styles } = useStyles();

  const {
    treeRef,
    logModalRef,
    copyRoleModalRef,
    roles,
    rolesFetchLoading,
    selectedRole,
    roleAuthOriginData,
    editAuthData,
    fetchAuthDataLoading,
    currentEditNode,
    originDataReload,
    handleTreeNodeSelect,
    handleTreeNodeChange,
    handleTreeNodeAdd,
    handleCopyRole,
    handleDrop,
    handleSave,
    setAuthState,
    setCheckedList,
    setUsers,
    setDataChange,
    handleShowLogClick,
    handleCopyRoleClick,
  } = useRolesManagement();

  const handleRenderExtraActions = useCallback(
    (node: TreeDataNodeWithParents) => {
      return (
        <>
          <Tooltip title="复制">
            <Button
              authId={authIdsMap.roleAndPermissionSetting.add}
              icon={<CopyOutlined />}
              size="small"
              type="text"
              className="hover:!text-primary"
              onClick={(e) => handleCopyRoleClick(e, node)}
            />
          </Tooltip>
          <Tooltip title="日志">
            <Button
              icon={<FileTextOutlined />}
              size="small"
              type="text"
              className="hover:!text-primary"
              onClick={(e) => handleShowLogClick(e, node)}
            />
          </Tooltip>
        </>
      );
    },
    [handleCopyRoleClick, handleShowLogClick],
  );

  return (
    <Flex vertical className={styles.container}>
      {/* 复制弹窗放在最外层 因为角色tree的行操作是鼠标移入才渲染，会导致modal被卸载 */}
      <CopyRole
        modalRef={copyRoleModalRef}
        currentRole={currentEditNode}
        onOk={handleCopyRole}
      />
      <OperationLogModal
        hideBtn
        ref={logModalRef}
        id={currentEditNode?.key + ''}
        operateModule={routerMap.rolesManagement.name}
        searchSource={SystemLogType.ERP}
        tableId="1742378668"
      />
      <div className="w-full p-xs">
        <Alert message="非超级管理员和管理员角色的员工，系统更新迭代新的功能时，默认是没有权限的，需要手工新增" />
      </div>

      <Flex flex={1} className="w-full">
        <Flex className={styles.leftContainer}>
          <Tree
            className={styles.roleTree}
            actionAuthId={{
              add: authIdsMap.roleAndPermissionSetting.add,
              edit: authIdsMap.roleAndPermissionSetting.edit,
              delete: authIdsMap.roleAndPermissionSetting.delete,
            }}
            selectedKeys={selectedRole ? [selectedRole?.key] : []}
            showAddLevelRadio={false}
            maxLabelLength={20}
            treeRef={treeRef}
            bizLabel="角色"
            treeLoading={rolesFetchLoading}
            containerWidth={300}
            treeData={roles}
            showSearch
            showAdd
            showDelete
            showEdit
            searchPlaceholder="输入角色名称搜索"
            onTreeNodeChange={handleTreeNodeChange}
            onTreeNodeAdd={handleTreeNodeAdd}
            onSelect={handleTreeNodeSelect}
            renderExtraActions={handleRenderExtraActions}
            onDrop={handleDrop}
          />
        </Flex>
        <Flex
          vertical
          justify="space-between"
          flex={1}
          className={styles.rightContainer}
        >
          <FullSpin spinning={fetchAuthDataLoading} />
          <Tabs
            style={{ backgroundColor: '#fff' }}
            items={[
              {
                label: '角色功能权限',
                key: 'roleFunctionAuth',
                children: (
                  <RoleFunctionAuth
                    authId={{
                      authId: authIdsMap.roleAndPermissionSetting.edit,
                      authType: 'disabled',
                    }}
                    authState={editAuthData?.functionAuth}
                    setAuthState={setAuthState}
                    setDataChange={setDataChange}
                    disabled={selectedRole?.admin || selectedRole?.normalAdmin}
                    selectedRole={selectedRole}
                    authSource={roleAuthOriginData?.functionAuth}
                    authSourceReload={originDataReload}
                  />
                ),
              },
              {
                label: '角色全局权限',
                key: 'roleGlobalAuth',
                children: (
                  <RoleGlobalAuth
                    authId={{
                      authId: authIdsMap.roleAndPermissionSetting.edit,
                      authType: 'disabled',
                    }}
                    globalAuth={roleAuthOriginData?.globalAuth}
                    checkedList={editAuthData?.globalAuth}
                    setCheckedList={setCheckedList}
                    setDataChange={setDataChange}
                    disabled={selectedRole?.admin || selectedRole?.normalAdmin}
                  />
                ),
              },
              {
                label: '角色成员',
                key: 'roleUsers',
                children: fetchAuthDataLoading ? null : (
                  <RoleUsers
                    authId={{
                      authId: authIdsMap.roleAndPermissionSetting.edit,
                      authType: 'disabled',
                    }}
                    users={editAuthData?.users}
                    setUsers={setUsers}
                    disabled={selectedRole?.admin}
                    selectedRole={selectedRole}
                    setDataChange={setDataChange}
                  />
                ),
              },
            ]}
          />
          <Condition visible={!selectedRole?.admin}>
            <Flex
              justify="end"
              style={{ backgroundColor: 'white', padding: '8px 12px' }}
            >
              <Button type="primary" onClick={handleSave}>
                保存
              </Button>
            </Flex>
          </Condition>
        </Flex>
      </Flex>
    </Flex>
  );
};

export default RolesManagement;
