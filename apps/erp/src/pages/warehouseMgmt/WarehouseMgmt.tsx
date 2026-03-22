import { Button, Space, Tree, VerticalSplitPane } from '@slt/base-ui';
import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { basicWarehousePageList } from '@slt/services';
import { useWarehouseMgmt } from './useWarehouseMgmt';
import { EnableNumberEnum } from '@slt/utils';
import { BatchEditCategory } from './components/batchEditCategory/BatchEditCategory';
import { authIdsMap } from '@/constants/authIds';

const WarehouseMgmt = () => {
  const {
    searchColumns,
    tableColumns,
    batchColumns,
    windowHeight,
    treeRef,
    tableRef,
    treeData,
    selectedNode,
    treeLoading,
    onTreeNodeChange,
    onTreeSortChange,
    onTreeNodeAdd,
    onSelectTreeNode,
    gotoWarehouseMgmt,
    mutateDeleteWarehouse,
    mutateDisableWarehouse,
    mutateEnableWarehouse,
    gotoAdd,
  } = useWarehouseMgmt();

  return (
    <VerticalSplitPane
      config={{
        minSize: 220,
      }}
      leftContext={
        <Tree
          treeRef={treeRef}
          height={windowHeight - 142}
          treeData={treeData}
          treeLoading={treeLoading}
          maxLabelLength={20}
          showSearch
          showAdd
          showDelete
          showEdit
          deleteConfirm={{
            content: '确定要删除该分类吗？',
          }}
          searchPlaceholder="请输入分类名称定位"
          actionAuthId={{
            add: authIdsMap.warehouseManagement.editCategory,
            edit: authIdsMap.warehouseManagement.editCategory,
            delete: authIdsMap.warehouseManagement.editCategory,
          }}
          onTreeNodeChange={onTreeNodeChange}
          onTreeSortChange={onTreeSortChange}
          onTreeNodeAdd={onTreeNodeAdd}
          onSelect={onSelectTreeNode}
        />
      }
      rightContext={
        <BizTable
          requestConfig={{
            api: basicWarehousePageList(),
            extraParams: {
              categoryId: selectedNode?.key,
            },
          }}
          table={{
            tableRef,
            rowKey: 'id',
            id: 'warehouseMgmt',
            columns: tableColumns,
            rowSelection: { type: 'checkbox' },
            wrapperClassName: 'px-sm',
          }}
          toolbar={{
            left: (
              <Space>
                <Button type="primary" onClick={gotoAdd} authId="142">
                  新增
                </Button>
                <BatchDropdown
                  tableRef={tableRef}
                  disableProps={{
                    tableId: 'mutateDisableWarehouse',
                    batchResult: true,
                    getTableColumns: () => batchColumns,
                    onConfirm: (ids) => {
                      return mutateDisableWarehouse({ ids: ids.join(',') });
                    },
                    authId: '144',
                  }}
                  enableProps={{
                    tableId: 'mutateEnableWarehouse',
                    batchResult: true,
                    getTableColumns: () => batchColumns,
                    onConfirm: (ids) => {
                      return mutateEnableWarehouse({ ids: ids.join(',') });
                    },
                    authId: '145',
                  }}
                  deleteProps={{
                    tableId: 'mutateDeleteWarehouse',
                    batchResult: true,
                    copyKey: 'code',
                    getTableColumns: () => batchColumns,
                    onConfirm: (ids) => {
                      return mutateDeleteWarehouse({ ids: ids.join(',') });
                    },
                    authId: '146',
                  }}
                  customItems={{
                    after: [
                      {
                        key: 'batchEditCategory',
                        authId: '2369',
                        label: <BatchEditCategory tableRef={tableRef} />,
                      },
                    ],
                  }}
                />
                <Button onClick={gotoWarehouseMgmt}>云仓控制台</Button>
              </Space>
            ),
          }}
          showRowIndex
          search={{
            searchColumns,
            initialValues: {
              enable: EnableNumberEnum.启用,
            },
          }}
        />
      }
    />
  );
};

export default WarehouseMgmt;
