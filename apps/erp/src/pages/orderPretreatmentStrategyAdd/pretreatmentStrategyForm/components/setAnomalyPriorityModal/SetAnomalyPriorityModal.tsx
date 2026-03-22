import { useMemo } from 'react';
import {
  EditableTable,
  Modal,
  SysTooltip,
  Typography,
  inputNumberProps,
  type EditableTableColumnType,
} from '@slt/base-ui';
import { useSetAnomalyPriorityModal } from './useSetAnomalyPriorityModal';
import type { OmsOrderExceptionDTO } from '@slt/services';

export const SetAnomalyPriorityModal = () => {
  const {
    dataSource,
    initLoading,
    saveLoading,
    editableTableRef,
    handleShowModal,
    handleDataChange,
    handleCancel,
    handleOk,
  } = useSetAnomalyPriorityModal();

  const columns = useMemo(
    (): EditableTableColumnType<OmsOrderExceptionDTO>[] => [
      {
        title: '序号',
        key: 'index',
        editable: false,
        width: '10%',
        render: (_, index) => Number(index) + 1,
      },
      {
        title: '异常类型',
        key: 'exceptionName',
        width: '40%',
        editable: false,
      },
      {
        titleRender: () => (
          <span>
            优先级
            <SysTooltip title="异常类型默认优先级为99；优先级在订单下载、订单预处理时有效，如果符合多个异常，将根据优先级自动取优先级高的异常；多个异常优先级相同时，新的异常不会覆盖原有的异常，手动设定异常不受优先级控制。" />
          </span>
        ),
        key: 'exceptionOrder',
        width: '40%',
        valueType: 'inputNumberInt',
        formItemProps: {
          initialValue: 99,
          rules: [{ required: true, message: '请输入优先级' }],
        },
        fieldProps: {
          min: 1,
          max: 99,
          ...inputNumberProps.int,
        },
      },
    ],
    [],
  );

  return (
    <Modal
      type="edit"
      title="设置异常优先级"
      trigger={
        <Typography.Link onClick={handleShowModal}>
          设置异常优先级
        </Typography.Link>
      }
      confirmLoading={saveLoading}
      onOk={handleOk}
      onCancel={handleCancel}
    >
      <EditableTable
        id="setAnomalyPriorityTable"
        rowKey="id"
        ref={editableTableRef}
        loading={initLoading}
        columns={columns}
        dataSource={dataSource}
        pagination={false}
        scroll={{ y: 480 }}
        handleSave={(_, list) => {
          handleDataChange(list ?? []);
        }}
      />
    </Modal>
  );
};
