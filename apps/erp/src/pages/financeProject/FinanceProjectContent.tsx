import { AddFinanceProjectModal } from '@/components/biz';
import { FinanceProjectType } from '@/components/biz/addFinanceProjectModal/types';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { TreeDataNodeWithParents } from '@slt/base-ui';
import { Button, Flex, message } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicFinanceProjectBatchDelete,
  basicFinanceProjectBatchDisable,
  basicFinanceProjectBatchEnable,
  basicFinanceProjectCategoryCreate,
  basicFinanceProjectCategoryDelete,
  basicFinanceProjectCategoryQueryTree,
  basicFinanceProjectCategoryUpdate,
  basicFinanceProjectDelete,
  basicFinanceProjectPageQueryUrl,
} from '@slt/services';
import type { Key, ReactElement } from 'react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { searchConfigs, useTableColumns } from './columns';
import { useFinanceProjectContext } from './contexts';
import { useTabSearch } from '@/store/system';

/**
 * @description 收入项目/费用项目
 * @author anye
 * @date 2024-11-04
 */
const FinanceProjectContent = () => {
  const [extraParams, setExtraParams] = useState<CommonRecord>();

  const { projectType } = useFinanceProjectContext();

  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { tabSearch } = useTabSearch<{ labelValue: string }>();

  const { openTab } = useOpenTab();

  const {
    data: treeData,
    reload: reloadTreeData,
    isLoading,
  } = useQuery(
    basicFinanceProjectCategoryQueryTree({ projectCategoryType: projectType }),
  );

  const { mutate: mutateFinanceProjectBatchEnable } = useMutation(
    basicFinanceProjectBatchEnable,
  );

  const { mutate: mutateFinanceProjectBatchDisable } = useMutation(
    basicFinanceProjectBatchDisable,
  );

  const { mutate: mutateFinanceProjectBatchDelete } = useMutation(
    basicFinanceProjectBatchDelete,
  );

  const { mutate: mutateFinanceProjectDelete } = useMutation(
    basicFinanceProjectDelete,
  );

  const { mutate: mutateFinanceProjectCategoryCreate } = useMutation(
    basicFinanceProjectCategoryCreate,
  );

  const { mutate: mutateFinanceProjectCategoryUpdate } = useMutation(
    basicFinanceProjectCategoryUpdate,
  );

  const { mutate: mutateFinanceProjectCategoryDelete } = useMutation(
    basicFinanceProjectCategoryDelete,
  );

  const reload = useCallback(async () => {
    reloadTreeData();
    await tableRef.current?.reload();
  }, [reloadTreeData]);

  const onTreeNodeAdd = useCallback(
    async (p: { parentId?: Key; title: string }) => {
      const { data } = await mutateFinanceProjectCategoryCreate({
        projectCategoryType: projectType,
        parentId: p.parentId ? Number(p.parentId) : undefined,
        projectCategoryName: p.title,
      });

      reload();
      return !!data;
    },
    [mutateFinanceProjectCategoryCreate, projectType, reload],
  );

  const onTreeSortChange = useCallback(
    async (p: { key: Key; parentId?: Key; sortedKeys?: Key[] }) => {
      const { data } = await mutateFinanceProjectCategoryUpdate({
        id: Number(p.key),
        parentId: p.parentId ? Number(p.parentId) : undefined,
        sortedIds: p.sortedKeys?.map(Number),
      });

      reload();
      return !!data;
    },
    [mutateFinanceProjectCategoryUpdate, reload],
  );

  const selectedNodeRef = useRef<TreeDataNodeWithParents | undefined>();
  const treeRef = useRef<{
    setCurrentSelectNodes: (nodes?: TreeDataNodeWithParents[]) => void;
  }>(null);

  const onTreeNodeChange = useCallback(
    async (params: {
      key: Key;
      value?: string;
      node: TreeDataNodeWithParents;
      type: 'edit' | 'delete';
    }) => {
      const { type, value, key } = params;
      if (type === 'edit') {
        const { success } = await mutateFinanceProjectCategoryUpdate({
          id: Number(key),
          projectCategoryName: value || '',
        });
        if (success) {
          message.success('编辑成功');
          reload();
        }
      } else {
        const { success, data } = await mutateFinanceProjectCategoryDelete({
          id: Number(key),
        });
        if (success && data) {
          message.success('删除成功');
          reload();

          if (selectedNodeRef.current?.key === key) {
            // 删除当前节点时，选中最顶层
            selectedNodeRef.current = treeData?.[0];
            treeRef?.current?.setCurrentSelectNodes(
              treeData?.[0] ? [treeData[0]] : undefined,
            );
            setExtraParams({ projectCategoryId: treeData?.[0].key || -1 });
          }
        }
      }
      return true;
    },
    [
      mutateFinanceProjectCategoryDelete,
      mutateFinanceProjectCategoryUpdate,
      reload,
      treeData,
    ],
  );

  const onSelect = useCallback(
    (_: Key[], info: { node: TreeDataNodeWithParents }) => {
      selectedNodeRef.current = info.node;
    },
    [],
  );

  const leftToolbar = useMemo((): ReactElement => {
    return (
      <Flex vertical={false} gap={8}>
        <AddFinanceProjectModal
          title={
            projectType === FinanceProjectType['收入项目']
              ? '新增收入项目'
              : '新增费用项目'
          }
          selectedNode={selectedNodeRef.current}
          projectType={projectType}
          reload={reload}
          trigger={(showModal) => (
            <Button
              type="primary"
              authId={
                projectType === FinanceProjectType['收入项目'] ? '95' : '102'
              }
              onClick={showModal}
            >
              新增
            </Button>
          )}
        />
        <BatchDropdown
          tableRef={tableRef}
          enableProps={{
            batchResult: true,
            tableId: '1730881468',
            authId:
              projectType === FinanceProjectType['收入项目'] ? '99' : '106',
            onConfirm: (ids) => {
              return mutateFinanceProjectBatchEnable({
                ids: ids.join(','),
              });
            },
          }}
          disableProps={{
            batchResult: true,
            tableId: '1730881477',
            authId:
              projectType === FinanceProjectType['收入项目'] ? '98' : '105',
            onConfirm: (ids) => {
              return mutateFinanceProjectBatchDisable({
                ids: ids.join(','),
              });
            },
          }}
          deleteProps={{
            batchResult: true,
            tableId: '1730881484',
            authId:
              projectType === FinanceProjectType['收入项目'] ? '97' : '104',
            onConfirm: (ids) => {
              return mutateFinanceProjectBatchDelete({ ids: ids.join(',') });
            },
          }}
          reload={reload}
        />
      </Flex>
    );
  }, [
    mutateFinanceProjectBatchDelete,
    mutateFinanceProjectBatchDisable,
    mutateFinanceProjectBatchEnable,
    projectType,
    reload,
    selectedNodeRef.current,
  ]);

  const handleToDetailLedger = (record: CommonRecord) => {
    openTab(routerMap.profitDetailLedger.route, {
      tabSearch: {
        categoryNos: {
          label: record.projectName,
          value: record.projectNo,
        },
      },
    });
  };

  const tableColumns = useTableColumns({
    handleToDetailLedger,
    reload,
    mutateFinanceProjectDelete,
  });

  return (
    <BizTable
      table={{
        wrapperClassName: twMerge('px-sm'),
        id: '1730702289',
        columns: tableColumns,
        tableRef,
        rowSelection: { type: 'checkbox' },
        rowKey: 'id',
      }}
      search={{
        searchColumns: searchConfigs(projectType),
        initialValues: { enable: true, labelValue: tabSearch?.labelValue },
      }}
      requestConfig={{
        api: { url: basicFinanceProjectPageQueryUrl },
        extraParams: { ...extraParams, projectType },
      }}
      treeProps={{
        treeRef,
        treeData,
        treeLoading: isLoading,
        showSearch: true,
        showAdd: true,
        showDelete: true,
        showEdit: true,
        depth: 2,
        onClick: (_, node) => {
          setExtraParams({ projectCategoryId: node.key || -1 });
        },
        onTreeNodeAdd,
        onTreeSortChange,
        onTreeNodeChange,
        onSelect,
      }}
      toolbar={{ left: leftToolbar }}
    />
  );
};

export default FinanceProjectContent;
