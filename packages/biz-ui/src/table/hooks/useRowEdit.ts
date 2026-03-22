/**
 * @hookName bizTable支持行编辑额hook
 * @description 通过新增bizTable
 * 如果想点击该区域不触发行编辑，请设置className为ant-row-clickRowNotSave
 */
import { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import type { BizTableColumnType, BizTableRowEditConfig } from '../types';
import type { CommonRecord } from '@slt/base-utils';
import type { TableProps, FormInstance } from '@slt/base-ui';
import { isEqual } from 'lodash-es';
import { EditableTableRow, EditableTableCell } from '@slt/base-ui';
import { useStyles } from '../styles';

export const useRowEdit = <DTO extends CommonRecord>({
  enabled = false,
  trigger = 'rowClick',
  columns,
  dataSource = [],
  rowKey,
  // getRowEditReason,
  submit,
  virtual,
  setDataSource,
  isRowEditable,
  tableContainerRef,
  tableOnRow,
}: {
  enabled?: boolean;
  dataSource: DTO[];
  columns: BizTableColumnType<DTO>[];
  rowKey: TableProps<DTO>['rowKey'];
  submit?: BizTableRowEditConfig<DTO>['submit'];
  trigger?: 'rowClick' | 'explicit';
  virtual?: boolean;
  isRowEditable?: (record: DTO) => boolean;
  getRowEditReason?: (record: DTO) => Promise<string>;
  setDataSource?: React.Dispatch<React.SetStateAction<DTO[]>>;
  tableContainerRef?: React.RefObject<HTMLDivElement>;
  tableOnRow?: TableProps<DTO>['onRow'];
}) => {
  //当前编辑行key
  const [editingKey, setEditingKey] = useState<string | null>(null);
  //当前form引用
  const currentFormRef = useRef<FormInstance | null>(null);
  //草稿存储引用方便回滚
  const dataDraftRef = useRef<DTO | null>(null);
  // 记录原始数据，用于回滚
  const originalDataRef = useRef<DTO | null>(null);
  // 记录所有字段变更历史，用于回滚
  const fieldChangeHistoryRef = useRef<Map<string, any>>(new Map());
  // 缓存可编辑列的 key
  const editableColumnsKeysRef = useRef<Set<string>>(new Set());
  const { styles } = useStyles();

  //获取rowkey
  const getRowKey = useCallback(
    (record: DTO): string => {
      if (typeof rowKey === 'function') {
        return String(rowKey(record));
      }
      return String(record[rowKey as keyof DTO]);
    },
    [rowKey],
  );

  // 处理行中编辑字段有依赖的联动逻辑
  const handleFieldChange = useCallback(
    (fieldName: string, value: any, record: DTO) => {
      if (!currentFormRef.current) {
        return;
      }

      try {
        // 记录所有字段变更，包括手动修改的字段
        fieldChangeHistoryRef.current.set(fieldName, value);

        // 找到对应的列配置
        const column = columns.find((col) => col.key === fieldName);
        if (!column?.onCellEditorChange) {
          return;
        }

        // 调用列的 onCellEditorChange 获取需要同步更新的字段
        const changes = column.onCellEditorChange(
          value,
          record,
          currentFormRef.current,
        );

        if (changes && Object.keys(changes).length > 0) {
          // 记录所有联动变更的字段，用于回滚
          Object.entries(changes).forEach(([key, val]) => {
            fieldChangeHistoryRef.current.set(key, val);
          });

          // 更新草稿数据
          if (dataDraftRef.current) {
            dataDraftRef.current = { ...dataDraftRef.current, ...changes };
          }

          // 同步更新表单字段值
          Object.entries(changes).forEach(([key, val]) => {
            currentFormRef.current?.setFieldValue(key, val);
          });
        }
      } catch (error) {
        console.error('更新失败', error);
      }
    },
    [columns],
  );

  // 手动回滚当前编辑行
  const handleRollback = useCallback(
    (closeEditing?: boolean) => {
      if (!editingKey) {
        return;
      }

      // 构建完整的恢复数据
      const restoreData: Partial<DTO> = {};

      // 首先从原始数据中获取值
      if (originalDataRef.current) {
        Object.assign(restoreData, originalDataRef.current);
      }

      // 然后补充可编辑字段的默认值（如果原始数据中没有的话）
      editableColumnsKeysRef.current.forEach((key) => {
        const k = key as keyof DTO;
        if (!(k in restoreData)) {
          // 如果原始数据中没有这个字段，说明后端没返回这个字段，统一直接设置为undefined
          restoreData[k] = originalDataRef?.current?.[k] ?? undefined;
        }
      });

      // 恢复表单值到原始状态
      if (currentFormRef?.current) {
        currentFormRef.current.setFieldsValue(restoreData);
      }

      // 清除字段变更历史
      fieldChangeHistoryRef.current.clear();

      // 重置草稿数据为原始数据
      if (originalDataRef.current) {
        dataDraftRef.current = { ...originalDataRef.current };
      } else {
        dataDraftRef.current = null;
      }

      if (closeEditing) {
        setEditingKey(null);
      }
    },
    [editingKey],
  );

  // 缓存可编辑列的 keys
  useMemo(() => {
    const editableKeys = new Set<string>();
    columns.forEach((col) => {
      if (col.valueType || col.renderFormItem) {
        editableKeys.add(col.key);
      }
    });
    editableColumnsKeysRef.current = editableKeys;
  }, [columns]);

  // 优化深度比较，只比较真正改变的字段
  const getChangedFields = useCallback(
    (draft: DTO, original: DTO): Partial<DTO> => {
      const changed: Partial<DTO> = {};

      // 只对可编辑的列进行比较
      editableColumnsKeysRef.current.forEach((key) => {
        const k = key as keyof DTO;
        if (draft[k] !== original[k] && !isEqual(draft[k], original[k])) {
          changed[k] = draft[k];
        }
      });

      return changed;
    },
    [],
  );

  // 手动保存当前编辑行
  const handleSaveCurrentRow = useCallback(async (): Promise<boolean> => {
    if (!editingKey || !enabled) {
      return true;
    }

    // 验证当前表单
    if (currentFormRef.current) {
      try {
        await currentFormRef.current.validateFields();
      } catch (error) {
        return false;
      }
    }

    // 提交当前行变更信息至业务层
    const original = originalDataRef.current;
    const draft = dataDraftRef.current;

    if (original && draft) {
      //使用缓存中的进行比较
      const changed = getChangedFields(draft, original);

      // 如果有变化则提交业务层处理否则不做处理
      if (Object.keys(changed).length > 0) {
        const isSuccess = await submit?.(changed, draft, dataSource);

        if (Array.isArray(isSuccess) && setDataSource) {
          // 批量更新优化
          const updateMap = new Map(
            isSuccess.map((item: { key: string; update: Partial<DTO> }) => [
              item.key,
              item.update,
            ]),
          );

          setDataSource((prev) => {
            return prev.map((item) => {
              const itemKey = getRowKey(item);
              const update = updateMap.get(itemKey);
              return update ? { ...item, ...update } : item;
            });
          });
        } else if (typeof isSuccess === 'object' && isSuccess !== null) {
          // 单行更新优化
          setDataSource((prev) => {
            const index = prev.findIndex(
              (item) => getRowKey(item) === editingKey,
            );
            if (index === -1) {
              return prev;
            }

            const newData = [...prev];
            newData[index] = { ...newData[index], ...isSuccess };
            return newData;
          });
        } else if (typeof isSuccess === 'boolean' && isSuccess) {
          // 直接更新数据源
          setDataSource((prev) => {
            const index = prev.findIndex(
              (item) => getRowKey(item) === editingKey,
            );
            if (index === -1) {
              return prev;
            }

            const newData = [...prev];
            newData[index] = draft;
            return newData;
          });
        }

        if (!isSuccess) {
          handleRollback();
          return false;
        }
      }
    }
    return true;
  }, [
    editingKey,
    enabled,
    submit,
    dataSource,
    setDataSource,
    getRowKey,
    handleRollback,
    getChangedFields,
  ]);

  // 优化列转换，避免每次 editingKey 变化都重新计算所有列
  const editableColumns = useMemo(() => {
    if (!enabled) {
      return columns;
    }

    return columns.map((col) => {
      const isEditable = editableColumnsKeysRef.current.has(col.key);

      if (!isEditable) {
        return col;
      }

      const {
        valueType,
        renderFormItem,
        fieldProps,
        formItemProps,
        fieldPropsWithRecord,
        ...restCol
      } = col;

      // 转换为 editableTable 的列配置格式
      return {
        ...restCol,
        valueType,
        renderFormItem,
        fieldProps: fieldProps || {},
        formItemProps: formItemProps || {},
        fieldPropsWithRecord,
        editable: (record: DTO) => getRowKey(record) === editingKey,
        onCell: (record: DTO) => ({
          record,
          getRowKey,
          column: {
            ...col,
            render:
              getRowKey(record) === editingKey && col.editable
                ? undefined
                : col?.render,
          },
          virtual,
        }),
      };
    });
  }, [enabled, columns, editingKey, getRowKey, virtual]);

  //行编辑时实时更新草稿以及当前界面展示
  const handleRowSave = useCallback(
    (r: DTO, changedValues?: Partial<DTO>) => {
      // 更新草稿数据，创建新对象避免污染原始数据
      dataDraftRef.current = { ...r };

      // 如果有字段变更，处理联动逻辑，这种是处理类似折后金额变动会同步修改折扣这种情况
      if (changedValues && Object.keys(changedValues).length > 0) {
        Object.entries(changedValues).forEach(([fieldName, value]) => {
          handleFieldChange(fieldName, value, r);
        });
      }
    },
    [handleFieldChange],
  );

  //切换行
  const handleSwitchRow = useCallback(
    async (next: DTO) => {
      const nextKey = getRowKey(next);
      //处理当前激活编辑行逻辑
      if (!enabled) {
        return;
      }
      if (editingKey === nextKey) {
        // 如果点击的是同一行，不做任何处理
        return;
      }

      const saveSuccess = await handleSaveCurrentRow();
      if (!saveSuccess) {
        return;
      }

      if (next) {
        const canEditable = isRowEditable ? isRowEditable(next) : true;
        if (!canEditable) {
          /***保留逻辑，把各种错误行抛到上层 目前没啥用.后续用的时候可以放开*/
          // await getRowEditReason?.(next);
          return;
        }
      }

      //开始切换下一行编辑
      if (editingKey !== nextKey) {
        setEditingKey(nextKey);
        dataDraftRef.current = { ...next };
        originalDataRef.current = { ...next };
        fieldChangeHistoryRef.current.clear();
      }
    },
    [editingKey, getRowKey, enabled, isRowEditable, handleSaveCurrentRow],
  );

  //点击行事件
  const onRow = useCallback(
    (record: DTO, _index?: number) => {
      const { onClick, ...restTableOnRow } = tableOnRow?.(record, _index) || {};
      return {
        record,
        'data-row-key': getRowKey(record),
        showFormItem: getRowKey(record) === editingKey,
        handleSave: handleRowSave,
        onFieldChange: handleFieldChange,
        formRegister: {
          onRegister: (form: FormInstance) => {
            if (getRowKey(record) === editingKey) {
              currentFormRef.current = form;
            }
          },
          onUnregister: (form: FormInstance) => {
            if (currentFormRef.current === form) {
              currentFormRef.current = null;
            }
          },
        },
        //处理编辑行样式
        className:
          editingKey === getRowKey(record)
            ? `${styles.editRowClassName}`
            : undefined,
        onClick:
          trigger === 'rowClick'
            ? (event: any) => {
                if (
                  editingKey === null &&
                  (isRowEditable ? isRowEditable(record) : true)
                ) {
                  currentFormRef?.current?.resetFields();
                  setEditingKey(getRowKey(record));
                }

                onClick?.(event);
                void handleSwitchRow(record);
              }
            : onClick,
        ...restTableOnRow,
      };
    },
    [
      editingKey,
      getRowKey,
      handleSwitchRow,
      trigger,
      handleRowSave,
      handleFieldChange,
      styles.editRowClassName,
      isRowEditable,
      tableOnRow,
    ],
  );

  // 直接用用 editableTable 的组件
  const components = useMemo(
    () => ({
      body: {
        row: EditableTableRow,
        cell: EditableTableCell,
      },
    }),
    [],
  );

  //重置
  const onResetRowEditState = useCallback(() => {
    if (!enabled) {
      return;
    }

    handleRollback(true);
    setEditingKey(null);
  }, [handleRollback, setEditingKey, enabled]);

  useEffect(() => {
    if (!enabled || !editingKey) {
      return;
    }

    const handleGlobalClick = async (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target || !tableContainerRef?.current) {
        return;
      }

      const clickNoSaveElement = target.closest('.ant-row-clickRowNotSave');
      if (clickNoSaveElement) {
        handleRollback(true);
        return;
      }

      const tableBody = tableContainerRef.current.querySelector(
        virtual
          ? '.ant-table-tbody-virtual-scroll-container'
          : '.ant-table-body',
      );
      const isInTableBody = tableBody?.contains(target);

      if (isInTableBody) {
        const clickedRow = target.closest('[data-row-key]');
        if (!clickedRow) {
          const saveSuccess = await handleSaveCurrentRow();
          if (saveSuccess) {
            handleRollback(true);
          }
        }
      }
    };

    document.addEventListener('click', handleGlobalClick, true);
    return () => {
      document.removeEventListener('click', handleGlobalClick, true);
    };
  }, [
    enabled,
    editingKey,
    handleSaveCurrentRow,
    tableContainerRef,
    virtual,
    handleRollback,
  ]);

  return {
    columns: enabled ? editableColumns : columns,
    onRow: enabled ? onRow : undefined,
    editingKey,
    components,
    getRowKey,
    handleRollback,
    onResetRowEditState,
    handleSaveCurrentRow,
  };
};
