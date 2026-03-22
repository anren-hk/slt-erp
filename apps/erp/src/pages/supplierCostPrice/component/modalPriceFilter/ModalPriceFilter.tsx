import { Modal, Table } from '@slt/base-ui';
import React, { useCallback } from 'react';
import { columns } from './column';
import type { SupplierPriceBookVO } from '@slt/services';

type ModalPriceFilterProps = {
  isModalOpen: boolean;
  type: string;
  handleOk: () => void;
  handleCancel: () => void;
  dataSource: SupplierPriceBookVO[];
};

const ModalPriceFilter: React.FC<ModalPriceFilterProps> = (
  props: ModalPriceFilterProps,
) => {
  const { type, isModalOpen, handleOk, handleCancel, dataSource = [] } = props;

  const handleConfirmOk = () => {
    handleOk();
  };

  const handleConfirmCancel = () => {
    handleCancel();
  };

  const getColumns = useCallback((type: string) => {
    const excludedColumns = ['merchantCustomName', 'merchantNo'];
    if (type === 'add') {
      // 过滤掉指定数组中的列
      return columns.filter((col) => !excludedColumns.includes(col.dataIndex));
    } else {
      return columns; // 如果不是 'add'，返回原始 columns
    }
  }, []);

  return (
    <>
      <Modal
        title="提示"
        okText="过滤并保存"
        open={isModalOpen}
        onOk={handleConfirmOk}
        onCancel={handleConfirmCancel}
        type="view"
        size="xl"
      >
        <span>
          以下商品公式修改后折前单价为空或为负数,保存将过滤该商品,是否继续?
        </span>
        <Table
          id="id"
          columns={getColumns(type)}
          dataSource={dataSource}
          pagination={false}
        />
      </Modal>
    </>
  );
};

export default ModalPriceFilter;
