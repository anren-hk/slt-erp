import { useCallback, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type {
  DynamicDataDTO,
  DynamicDataEditableTableProps,
} from './DynamicDataEditableTable.types';
import { message, msgWarn } from '@slt/base-ui';

export const useDynamicDataEditableTable = (
  props: DynamicDataEditableTableProps,
) => {
  const {
    editableTableRef,
    required = true,
    tableProps,
    showRowSelection = true,
    maxNum,
    value,
    showAddDelBtn = true,
    onChange,
  } = props;

  const [dataSource, setDataSource] = useState<DynamicDataDTO[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  const handleDataChange = useCallback(
    (list: DynamicDataDTO[]) => {
      setDataSource(list);
      onChange?.(list);
    },
    [onChange],
  );

  /** 添加行数据 */
  const handleAddRow = useCallback(() => {
    if (maxNum && dataSource.length >= maxNum) {
      msgWarn(`最多可添加${maxNum}条数据`);
      return;
    }

    const newDataSource = [...dataSource, { key: uuidv4() }];
    handleDataChange(newDataSource);
  }, [maxNum, dataSource, handleDataChange]);

  /** 删除行数据 */
  const handleDeleteRows = useCallback(() => {
    if (!selectedKeys.length) {
      message?.info('请先勾选数据');
      return;
    }

    const newDataSource = dataSource.filter(
      (r) => !selectedKeys.includes(r?.key || ''),
    );
    setSelectedKeys([]);
    handleDataChange(newDataSource);
  }, [dataSource, selectedKeys, handleDataChange]);

  useEffect(() => {
    setDataSource(value ?? []);
  }, [value]);

  return {
    required,
    dataSource,
    tableProps,
    editableTableRef,
    showRowSelection,
    selectedKeys,
    showAddDelBtn,
    setSelectedKeys,
    setDataSource,
    handleAddRow,
    handleDeleteRows,
    handleDataChange,
  };
};
