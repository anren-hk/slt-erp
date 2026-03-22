import { ColumnWidth, EditableTable, Flex, LinkButton } from '@slt/base-ui';
import type { DynamicDataEditableTableProps } from './DynamicDataEditableTable.types';
import { useDynamicDataEditableTable } from './useDynamicDataEditableTable';

export const DynamicDataEditableTable = (
  props: DynamicDataEditableTableProps,
) => {
  const {
    dataSource,
    tableProps,
    editableTableRef,
    showRowSelection,
    selectedKeys,
    showAddDelBtn,
    setSelectedKeys,
    handleAddRow,
    handleDeleteRows,
    handleDataChange,
  } = useDynamicDataEditableTable(props);

  return (
    <div>
      {showAddDelBtn ? (
        <Flex className="mb-xs w-full gap-sm">
          <LinkButton sceneType="add" onClick={handleAddRow}>
            添加行
          </LinkButton>
          <LinkButton sceneType="delete" onClick={handleDeleteRows}>
            删除行
          </LinkButton>
        </Flex>
      ) : null}
      <EditableTable
        {...tableProps}
        rowKey="key"
        ref={editableTableRef}
        dataSource={dataSource}
        pagination={false}
        rowSelection={
          showRowSelection
            ? {
                type: 'checkbox',
                columnWidth: ColumnWidth.Checkbox,
                selectedRowKeys: selectedKeys,
                onChange: (selectedRowKeys) => {
                  setSelectedKeys(selectedRowKeys as string[]);
                },
              }
            : undefined
        }
        handleSave={(_, list) => handleDataChange(list ?? [])}
      />
    </div>
  );
};
