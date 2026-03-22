import { useCallback, useMemo, useRef } from 'react';
import { useWindowSize } from 'usehooks-ts';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { TableColumnType, TreeDataNodeWithParents } from '@slt/base-ui';
import {
  ConfirmButton,
  msgError,
  msgInfo,
  msgSuccess,
  TableOperationGroup,
  Typography,
  TypographyV2,
} from '@slt/base-ui';
import {
  OperationLogModal,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicWarehouseBatchDelete,
  basicWarehouseBatchDisable,
  basicWarehouseBatchEnable,
  type ResponseBasicWarehousePageList,
} from '@slt/services';
import {
  CloudWarehouseEnum,
  EnableNumberEnum,
  enumToOptions,
  OwnerWarehouseEnum,
  SystemLogType,
} from '@slt/utils';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { specialTreeNode, WarehouseTypeEnum } from './constants';
import { useGoodsCategoryTreeData } from '@/hooks/bizHooks/useGoodsCategoryTreeData';
import { CategoryTreeTypeEnum } from '@/constants/common';
import { WarehouseSettingsModal } from '@/components/biz';
import { authIdsMap } from '@/constants/authIds';
import { useAuthCheckMap } from '@/hooks/useAuthCheckMap';

const { Link } = Typography;

export const useWarehouseMgmt = () => {
  const tableRef = useRef<BizTableRef<ResponseBasicWarehousePageList>>(null);
  const treeRef = useRef<{
    setCurrentSelectNodes: (nodes?: TreeDataNodeWithParents[]) => void;
  }>(null);

  const { mutate: mutateEnableWarehouse } = useMutation(
    basicWarehouseBatchEnable,
  );
  const { mutate: mutateDeleteWarehouse } = useMutation(
    basicWarehouseBatchDelete,
  );
  const { mutate: mutateDisableWarehouse } = useMutation(
    basicWarehouseBatchDisable,
  );

  const { openTab } = useOpenTab();
  const { authCheckMap } = useAuthCheckMap();

  const { height: windowHeight = 0 } = useWindowSize();

  const {
    treeData,
    selectedNode,
    treeLoading,
    onTreeNodeChange,
    onTreeSortChange,
    onTreeNodeAdd,
    onSelectTreeNode,
  } = useGoodsCategoryTreeData({
    treeRef,
    type: CategoryTreeTypeEnum.Warehouse,
  });

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const reload = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const gotoAdd = useCallback(() => {
    openTab(routerMap.warehouseAdd.route, {
      search:
        selectedNode?.key &&
        !specialTreeNode.includes(selectedNode?.key as string)
          ? {
              categoryId: selectedNode?.key,
              categoryName: selectedNode?.title,
            }
          : undefined,
    });
  }, [openTab, selectedNode?.key, selectedNode?.title]);

  const gotoEdit = useCallback(
    (id: string) => {
      openTab(routerMap.warehouseEdit.route, {
        search: {
          id,
        },
      });
    },
    [openTab],
  );

  const gotoWarehouseMgmt = useCallback(() => {
    // 检查是否有仓库管理查看权限
    const hasAuth = authCheckMap.cloudWarehouseConsole.access;
    if (!hasAuth) {
      msgInfo('无菜单查看权限');
      return;
    }

    openTab(routerMap.cloudWarehouseConsole.route);
  }, [authCheckMap.cloudWarehouseConsole.access, openTab]);

  const searchColumns: QueryFormListItem[] = useMemo(() => {
    return [
      {
        type: 'input',
        formItemProps: {
          label: '快捷查询',
          name: 'query',
        },
        fieldProps: {
          placeholder: '支持名称、编码、简称、拼音码联合查询',
        },
      },
      {
        type: 'select',
        fieldProps: {
          options: enumToOptions(EnableNumberEnum),
        },
        formItemProps: {
          label: '状态',
          name: 'enable',
        },
      },
      {
        type: 'select',
        fieldProps: {
          mode: 'multiple',
          options: enumToOptions(CloudWarehouseEnum),
        },
        formItemProps: {
          label: '是否绑定云仓',
          name: 'isCloudWarehouse',
        },
      },
      {
        type: 'select',
        fieldProps: {
          mode: 'multiple',
          options: enumToOptions(OwnerWarehouseEnum),
        },
        formItemProps: {
          label: '是否绑定货主',
          name: 'isOwnerWarehouse',
        },
      },
      {
        type: 'select',
        fieldProps: {
          options: enumToOptions(WarehouseTypeEnum),
        },
        formItemProps: {
          label: '仓库类型',
          name: 'warehouseType',
        },
      },
    ];
  }, []);

  const tableColumns = useMemo(() => {
    const columns: TableColumnType<ResponseBasicWarehousePageList>[] = [
      {
        title: '仓库名称',
        dataIndex: 'warehouseName',
        key: 'warehouseName',
        width: 200,
      },
      {
        title: '仓库编码',
        dataIndex: 'warehouseNo',
        key: 'warehouseNo',
        width: 180,
      },
      {
        title: '仓库分类',
        dataIndex: 'categoryName',
        key: 'categoryName',
        width: 180,
      },
      {
        title: '仓库类型',
        dataIndex: 'warehouseType',
        key: 'warehouseType',
        width: 180,
        render: (value: number) => WarehouseTypeEnum[value],
      },
      {
        title: '仓库状态',
        key: 'enable',
        dataIndex: 'enable',
        width: 120,
        render: (value: boolean) => {
          return value ? '启用' : '停用';
        },
      },
      {
        title: '绑定货主',
        key: 'isOwnerWarehouse',
        dataIndex: 'isOwnerWarehouse',
        width: 120,
        tooltips: '绑定货主后，外部ERP可通过奇门推送订单及售后单到系统中',
        render: (value) => {
          return value ? '是' : '否';
        },
      },
      {
        title: '绑定云仓',
        key: 'isCloudWarehouse',
        dataIndex: 'isCloudWarehouse',
        width: 120,
        tooltips: '绑定云仓后，该仓库的单据将推送给对应云仓',
        render: (value) => {
          return value ? '是' : '否';
        },
      },
      {
        title: '简称',
        key: 'warehouseShortName',
        dataIndex: 'warehouseShortName',
        width: 180,
      },
      {
        title: '拼音码',
        key: 'spellCode',
        dataIndex: 'spellCode',
        width: 120,
      },
      {
        title: '备注',
        key: 'remark',
        dataIndex: 'remark',
        width: 200,
      },
      {
        title: '操作',
        key: 'action',
        width: 'action',
        fixed: 'right',
        render: (_, record) => (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <Link key="edit" onClick={() => gotoEdit(record.id)}>
                    编辑
                  </Link>
                ),
                key: 'edit',
                authId: '143',
                show: true,
              },
              {
                label: (
                  <ConfirmButton
                    key="stop"
                    modalProps={{
                      title: '停用仓库',
                      content: '确定停用仓库吗?',
                      onOk: async () => {
                        const res = await mutateDisableWarehouse({
                          ids: record.id,
                        });
                        if (res.success) {
                          if (res.data?.allSuccess) {
                            msgSuccess('操作成功');
                            reload();
                            return;
                          }

                          const failData = res.data?.failList?.[0];
                          failData &&
                            msgError(failData?.failureReason ?? '停用失败');
                        }
                      },
                    }}
                  >
                    {(onClick) => (
                      <Link key="stop" onClick={onClick}>
                        停用
                      </Link>
                    )}
                  </ConfirmButton>
                ),
                key: 'stop',
                show: record.enable,
                authId: '144',
              },
              {
                label: (
                  <ConfirmButton
                    key="start"
                    modalProps={{
                      title: '启用仓库',
                      content: '确定启用仓库吗?',
                      onOk: async () => {
                        const res = await mutateEnableWarehouse({
                          ids: record.id,
                        });
                        if (res.success) {
                          if (res.data?.allSuccess) {
                            msgSuccess('操作成功');
                            reload();
                            return;
                          }

                          const failData = res.data?.failList?.[0];
                          failData &&
                            msgError(failData?.failureReason ?? '启用失败');
                        }
                      },
                    }}
                  >
                    {(onClick) => (
                      <Link key="start" onClick={onClick}>
                        启用
                      </Link>
                    )}
                  </ConfirmButton>
                ),
                key: 'start',
                show: !record.enable,
                authId: '145',
              },
              {
                label: (
                  <ConfirmButton
                    key="delete"
                    modalProps={{
                      title: '删除仓库',
                      content: '确定删除仓库吗?',
                      onOk: async () => {
                        const res = await mutateDeleteWarehouse({
                          ids: record.id,
                        });
                        if (res.success) {
                          if (res.data?.allSuccess) {
                            msgSuccess('操作成功');
                            reload();
                            return;
                          }

                          const failData = res.data?.failList?.[0];
                          failData &&
                            msgError(failData?.failureReason ?? '删除失败');
                        }
                      },
                    }}
                  >
                    {(onClick) => (
                      <Link key="delete" onClick={onClick}>
                        删除
                      </Link>
                    )}
                  </ConfirmButton>
                ),
                key: 'delete',
                show: true,
                authId: '146',
              },
              {
                label: (
                  <WarehouseSettingsModal
                    type="wms"
                    trigger={<TypographyV2.Link>绑定云仓</TypographyV2.Link>}
                    warehouseId={record?.id}
                    showDefaultWarehouse
                    onSuccess={() => tableRef.current?.reload()}
                  />
                ),
                authId: authIdsMap.cloudWarehouseConsole.addWms,
                key: 'wms',
                show: record?.isCloudWarehouse === CloudWarehouseEnum['否'],
              },
              {
                label: (
                  <WarehouseSettingsModal
                    type="oms"
                    trigger={<TypographyV2.Link>绑定货主</TypographyV2.Link>}
                    warehouseId={record?.id}
                    showDefaultWarehouse
                    onSuccess={() => tableRef.current?.reload()}
                  />
                ),
                authId: authIdsMap.cloudWarehouseConsole.addOms,
                key: 'oms',
                show:
                  record?.isOwnerWarehouse === OwnerWarehouseEnum['否'] ||
                  record.warehouseOwnerMulti,
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.warehouseMgmt.name}
                    searchSource={SystemLogType.ERP}
                    id={record.id}
                    tableId="1736304470"
                  />
                ),
                key: 'log',
                show: true,
              },
            ]}
          />
        ),
      },
    ];

    return columns;
  }, [
    reload,
    gotoEdit,
    mutateDeleteWarehouse,
    mutateDisableWarehouse,
    mutateEnableWarehouse,
  ]);

  const batchColumns = useMemo(() => {
    return [
      {
        title: '仓库名称',
        dataIndex: 'name',
        key: 'name',
      },
      {
        title: '仓库编码',
        dataIndex: 'code',
        key: 'code',
        width: 100,
      },
      {
        title: '失败原因',
        dataIndex: 'failureReason',
        key: 'failureReason',
      },
    ];
  }, []);

  return {
    searchColumns,
    tableColumns,
    batchColumns,
    windowHeight,
    tableRef,
    treeRef,
    treeData,
    selectedNode,
    treeLoading,
    gotoAdd,
    onTreeNodeChange,
    onTreeSortChange,
    onTreeNodeAdd,
    onSelectTreeNode,
    gotoWarehouseMgmt,
    mutateDeleteWarehouse,
    mutateDisableWarehouse,
    mutateEnableWarehouse,
  };
};
