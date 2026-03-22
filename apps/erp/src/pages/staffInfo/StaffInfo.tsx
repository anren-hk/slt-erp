import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  Condition,
  DeleteOutlined,
  Flex,
  Tooltip,
  useDesignToken,
  type TreeDataNodeWithParents,
} from '@slt/base-ui';
import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { departmentBossListUsers } from '@slt/services';
import { isUndefined } from 'lodash-es';
import { searchColumns } from './searchColumns';
import { useGetTableColumns } from './useGetTableColumns';
import { useStaffInfo } from './useStaffInfo.biz';
import { useCallback } from 'react';
import { useStyles } from './styles';
import { StaffWechatBindModal } from './components/staffWechatBindModal/StaffWechatBindModal';
import { authIdsMap } from '@/constants/authIds';

const StaffInfo = () => {
  const { openTab } = useOpenTab();

  const {
    treeRef,
    tableRef,
    departments,
    departmentsFetchLoading,
    extraQuery,
    wxBindModalRef,
    selectedDepartment,
    handleReload,
    handleTreeNodeSelect,
    handleTreeNodeChange,
    handleTreeNodeAdd,
    handleTreeSortChange,
    handleUserEnable,
    handleUserDisable,
    handleUserDelete,
    handleClickDelete,
    handleUnbindWechat,
    handleBindWechat,
  } = useStaffInfo();

  const tableColumns = useGetTableColumns({
    handleUserDelete,
    handleUnbindWechat,
    handleBindWechat,
  });

  const token = useDesignToken();

  const { styles } = useStyles();

  useTabRefresh({
    refreshFunc: () => {
      handleReload();
    },
  });

  const renderTitleStr = (
    node: TreeDataNodeWithParents,
    curTitle: React.ReactNode,
  ) => {
    return (
      <>
        {curTitle}({node.extra.num})
      </>
    );
  };

  const handleRenderExtraActions = useCallback(
    (node: TreeDataNodeWithParents) => {
      return (
        <Condition
          visible={
            typeof node.showDelete === 'boolean' ? node.showDelete : true
          }
        >
          <Tooltip title="删除">
            <Button
              authId={authIdsMap.staffInfo.departmentDelete}
              icon={<DeleteOutlined />}
              size="small"
              type="text"
              onClick={() => handleClickDelete(node)}
              className="hover:!text-primary"
            />
          </Tooltip>
        </Condition>
      );
    },
    [handleClickDelete],
  );

  return (
    <BizTable
      extraQuery={extraQuery}
      requestConfig={{
        api: {
          url: departmentBossListUsers().url,
        },
        beforeData: {
          beforeSearchData: (params) => {
            const { start, end, roleIds } = params;
            const newParams = {
              ...params,
              roleIds: roleIds?.join(','),
              loginOpen: isUndefined(params.loginOpen)
                ? undefined
                : Boolean(Number(params.loginOpen)),
              ...(start && end
                ? {
                    lastLoginTimeStart: start,
                    lastLoginTimeEnd: end,
                  }
                : {}),
            };
            if (newParams.start) {
              delete newParams.start;
            }
            if (newParams.end) {
              delete newParams.end;
            }
            return newParams;
          },
        },
      }}
      treeProps={{
        actionAuthId: {
          add: authIdsMap.staffInfo.departmentAdd,
          edit: authIdsMap.staffInfo.departmentEdit,
          delete: authIdsMap.staffInfo.departmentDelete,
        },
        rootKey: departments?.[0]?.key,
        searchPlaceholder: '请输入部门名称',
        maxLabelLength: 20,
        treeRef,
        bizLabel: '部门',
        treeData: departments,
        showSearch: true,
        showAdd: true,
        showEdit: true,
        treeLoading: departmentsFetchLoading,
        renderTitleStr,
        onTreeNodeChange: handleTreeNodeChange,
        onTreeNodeAdd: handleTreeNodeAdd,
        onSelect: handleTreeNodeSelect,
        onTreeSortChange: handleTreeSortChange,
        renderExtraActions: handleRenderExtraActions,
      }}
      toolbar={{
        left: (
          <Flex gap={8}>
            {/* 列表操作-微信绑定弹窗 */}
            <StaffWechatBindModal ref={wxBindModalRef} reload={handleReload} />
            <Button
              authId={authIdsMap.staffInfo.add}
              type="primary"
              onClick={() =>
                openTab(routerMap.staffInfoAdd.route, {
                  canBack: true,
                  // 如果是最高一级部门就不带过去了
                  search:
                    selectedDepartment?.key === departments[0]?.key
                      ? undefined
                      : {
                          departmentIds: selectedDepartment?.key,
                        },
                })
              }
            >
              新增
            </Button>
            <BatchDropdown
              reload={() => {
                tableRef.current?.reload();
              }}
              emptyMessage="请勾选职员数据"
              enableProps={{
                authId: authIdsMap.staffInfo.enable,
                tableId: '123-enable',
                batchResult: true,
                onConfirm: handleUserEnable,
                title: '温馨提示',
                content: (
                  <>
                    <div>确认启用所选职员吗？</div>
                    <div style={{ color: token.colorTextTertiary }}>
                      启用后，所选职员如果允许登录系统，职员可以正常登录。
                    </div>
                  </>
                ),
              }}
              disableProps={{
                authId: authIdsMap.staffInfo.disable,
                tableId: '123-disable',
                batchResult: true,
                onConfirm: handleUserDisable,
                title: '温馨提示',
                content: (
                  <>
                    <div>确认停用所选职员吗？</div>
                    <div style={{ color: token.colorTextTertiary }}>
                      停用后，所选职员将不允许登录系统。
                    </div>
                  </>
                ),
              }}
              deleteProps={{
                authId: authIdsMap.staffInfo.delete,
                tableId: '123-delete',
                batchResult: true,
                onConfirm: handleUserDelete,
              }}
              tableRef={tableRef}
            />
          </Flex>
        ),
      }}
      search={{
        searchColumns,
        initialValues: {
          enable: true,
        },
      }}
      manualRequest
      table={{
        wrapperClassName: styles.tableWrapper,
        tableRef,
        rowSelection: {},
        rowKey: 'id',
        id: '123',
        columns: tableColumns,
      }}
    />
  );
};

export default StaffInfo;
