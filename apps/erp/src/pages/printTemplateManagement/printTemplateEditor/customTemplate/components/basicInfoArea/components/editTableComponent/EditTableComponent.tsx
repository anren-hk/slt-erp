import {
  Checkbox,
  FormOutlined,
  Modal,
  Space,
  Typography,
  type CheckboxChangeEvent,
} from '@slt/base-ui';
import { useEditTableComponent } from './useEditTableComponent';
import { TableComponent } from '../../../tableComponent/TableComponent';

export const EditTableComponent = () => {
  const {
    visible,
    controlInfo,
    columnsOptions,
    checkedColumns,
    onCheckboxChange,
    showModal,
    handleCancel,
    handleOk,
    handleDeleteColumn,
    handleColumnPositionChange,
    handleColumnWidthChange,
    handleEditColumnName,
  } = useEditTableComponent();

  return (
    <>
      <Typography.Link onClick={showModal}>
        <FormOutlined className="mr-xxs" />
        编辑表格
      </Typography.Link>
      <Modal
        type="edit"
        size="xl"
        title="编辑表格"
        open={visible}
        destroyOnClose
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <Space direction="vertical" className="mb-md text-base">
          商品信息表格打印项
          <Space>
            {columnsOptions?.map((item) => {
              return (
                <Checkbox
                  checked={checkedColumns.includes(item.value)}
                  value={item.value}
                  key={item.value}
                  onChange={(e: CheckboxChangeEvent) => {
                    const value = e.target.checked;
                    onCheckboxChange(value, item);
                  }}
                >
                  {item.label}
                </Checkbox>
              );
            })}
          </Space>
        </Space>
        <div className="mb-sm grid select-none overflow-auto">
          <div className="flex justify-center">
            <TableComponent
              controlInfo={controlInfo}
              isEditColumn
              onDeleteColumn={handleDeleteColumn}
              onColumnPositionChange={handleColumnPositionChange}
              onColumnWidthChange={handleColumnWidthChange}
              onEditColumnName={handleEditColumnName}
            />
          </div>
        </div>
      </Modal>
    </>
  );
};
