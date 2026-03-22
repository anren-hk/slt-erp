import { CopyRole, RoleFunctionAuth } from '@features/biz';
import type { TreeDataNodeWithParents } from '@slt/base-ui';
import {
  Button,
  Condition,
  CopyOutlined,
  Flex,
  FullSpin,
  Tabs,
  Tooltip,
  Tree,
} from '@slt/base-ui';
import { useCallback } from 'react';
import { RoleUsers } from './components/roleUsers/RoleUsers';
import { useRolesManagement } from './RolesManagement.biz';
import { useStyles } from './RolesManagement.styles';

const RolesManagement = () => {
  const { styles } = useStyles();

  const {
    treeRef,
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
    setUsers,
    setDataChange,
    handleCopyRoleClick,
  } = useRolesManagement();

  const handleRenderExtraActions = useCallback(
    (node: TreeDataNodeWithParents) => {
      return (
        <Tooltip title="复制">
          <Button
            authId="235"
            icon={<CopyOutlined />}
            size="small"
            type="text"
            className="hover:!text-primary"
            onClick={(e) => handleCopyRoleClick(e, node)}
          />
        </Tooltip>
      );
    },
    [handleCopyRoleClick],
  );

  return (
    <Flex className={styles.container}>
      {/* 复制弹窗放在最外层 因为角色tree的行操作是鼠标移入才渲染，会导致modal被卸载 */}
      <CopyRole
        modalRef={copyRoleModalRef}
        currentRole={currentEditNode}
        onOk={handleCopyRole}
      />
      <Flex className={styles.leftContainer}>
        <Tree
          actionAuthId={{
            add: '235',
            edit: '236',
            delete: '237',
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
                    authId: '236',
                    authType: 'disabled',
                  }}
                  authState={editAuthData?.functionAuth}
                  setAuthState={setAuthState}
                  disabled={selectedRole?.admin || selectedRole?.normalAdmin}
                  selectedRole={selectedRole}
                  authSource={roleAuthOriginData?.functionAuth}
                  authSourceReload={originDataReload}
                  setDataChange={setDataChange}
                />
              ),
            },
            {
              label: '角色成员',
              key: 'roleUsers',
              children: (
                <RoleUsers
                  authId={{
                    authId: '236',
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
  );
};

export default RolesManagement;
