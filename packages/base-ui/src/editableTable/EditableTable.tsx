import type { CommonRecord } from '@slt/base-utils';
import { Flex, type FormInstance } from 'antd';
import { debounce, isNil } from 'lodash-es';
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ForwardedRef,
  type ReactElement,
} from 'react';
import { Table } from '../table';
import type { TableColumnType } from '../table/types';
import { handleRequiredTitle, updateTableColumns } from './columns';
import { EditableTableCell } from './EditableTableCell';
import { EditableTableRow } from './EditableTableRow';
import type {
  EditableTableCellProps,
  EditableTableColumnType,
  EditableTableProps,
  EditableTableRef,
  EditableTableRowProps,
} from './types';
import { createStyles } from 'antd-style';

/**
 * 表格滚动性能优化Hook - 在滚动时取消FormItem渲染优化滚动下卡顿现象
 */
const useScrollOptimization = (
  enable: boolean,
  dataSource?: CommonRecord[],
) => {
  const [showFormItem, setShowFormItem] = useState(true);
  const scrollTimerRef = useRef<number>();

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      // 如果未启用滚动优化且数据小于200条，直接返回
      if (!enable || (dataSource && dataSource?.length < 200)) {
        return;
      }

      // 清除之前的定时器
      if (scrollTimerRef.current) {
        window.clearTimeout(scrollTimerRef.current);
      }

      // 开始滚动，取消渲染FormItem
      if (showFormItem) {
        setShowFormItem(false);
      }

      // 停止滚动后恢复渲染FormItem
      scrollTimerRef.current = window.setTimeout(() => {
        setShowFormItem(true);
      }, 150); // 150ms 内没有新的滚动事件则认为滚动结束
    },
    [enable, dataSource, showFormItem],
  );

  return {
    // 如果未启用滚动优化，始终返回 true
    showFormItem: enable ? showFormItem : true,
    onScroll: handleScroll,
  };
};

const EditableTableComponent = <DataType extends CommonRecord>(
  props: EditableTableProps<DataType>,
  ref: ForwardedRef<EditableTableRef>,
): ReactElement => {
  const {
    columns,
    dataSource,
    handleSave,
    rowKey = 'id',
    showIndex = false,
    onRow,
    summaryData,
    enableScrollOptimization = false,
    className,
    showPopoverFormItem,
    virtual,
    onBatchModify,
    formatColumns,
    formatDataSource,
    ...restProps
  } = props;

  const { styles, cx } = useStyles();
  // 滚动优化
  const { showFormItem, onScroll } = useScrollOptimization(
    enableScrollOptimization,
    dataSource,
  );

  // 存储所有行的form实例
  const rowFormsRef = useRef<Set<FormInstance>>(new Set());

  const validateFlagRef = useRef(false);

  // 注册行orm实例
  const registerRowForm = useCallback((form: FormInstance) => {
    rowFormsRef.current.add(form);
  }, []);

  // 注销行的form实例
  const unregisterRowForm = useCallback((form: FormInstance) => {
    rowFormsRef.current.delete(form);
  }, []);

  const setValidateStatus = useCallback(() => {
    validateFlagRef.current = true;
  }, []);

  // 验证所有行
  const validateFields = useCallback(async () => {
    setValidateStatus();
    try {
      // 使用 Promise.all 并行处理所有 form 的校验
      const success = await Promise.all(
        Array.from(rowFormsRef.current).map((form) => {
          return form?.validateFields();
        }),
      );
      return success.every((item) => Boolean(item));
    } catch (error) {
      return false;
    }
  }, [setValidateStatus]);

  /**获取编辑表格中校验错误信息 */
  const getValidateErrors = useCallback(async () => {
    setValidateStatus();
    const errorList = await Promise.all(
      Array.from(rowFormsRef.current).map(async (form) => {
        try {
          await form.validateFields();
          return null;
        } catch (error: unknown) {
          const e = error as { errorFields?: { errors?: string[] }[] };
          return e.errorFields?.flatMap((item) => item.errors || []) || [];
        }
      }),
    );

    return errorList;
  }, [setValidateStatus]);

  /** 表单行操作 */
  const handleFormRow = useCallback(
    (operationFunc: (allRowForm: (FormInstance | null)[]) => void) => {
      const allRowForm = Array.from(rowFormsRef.current);
      operationFunc(allRowForm);
    },
    [],
  );

  const getRowKey = useCallback(
    (record: DataType) => {
      const index = typeof rowKey === 'function' ? rowKey(record) : rowKey;
      return record[index as keyof DataType];
    },
    [rowKey],
  );

  const onSave = useCallback(
    (record: DataType, changed: Partial<DataType> | undefined) => {
      setValidateStatus();

      if (isNil(dataSource)) {
        handleSave?.(undefined, undefined, undefined);
        return;
      }

      const newList = dataSource.map((item) =>
        getRowKey(record) === getRowKey(item) ? record : item,
      );

      handleSave?.(record, newList, changed);
    },
    [dataSource, getRowKey, handleSave, setValidateStatus],
  );

  const onTableRow = useCallback(
    (record: DataType, index?: number): EditableTableRowProps<DataType> => {
      return {
        ...onRow?.(record, index),
        record,
        handleSave: onSave,
        formRegister: {
          onRegister: registerRowForm,
          onUnregister: unregisterRowForm,
        },
        showFormItem,
      };
    },
    [onRow, onSave, registerRowForm, unregisterRowForm, showFormItem],
  );

  const CustomEditableTableCell = useCallback(
    (props: EditableTableCellProps<DataType>) => {
      const { onBlur, ...rest } = props;
      let value = showPopoverFormItem;
      /**编辑表格开启了虚拟列表后，表单校验提示信息默认以popover形式展示 */
      if (isNil(showPopoverFormItem) && virtual) {
        value = true;
      }

      return EditableTableCell({
        ...rest,
        getRowKey,
        showPopoverFormItem: value,
        virtual,
        onBlur: (e: React.FocusEvent<HTMLElement>) => {
          onBlur?.(e);
          setValidateStatus();
        },
      });
    },
    [showPopoverFormItem, virtual, getRowKey, setValidateStatus],
  );

  const onBatchModifyColumn = useCallback(
    (key: string, value?: number) => {
      if (dataSource?.length && !isNil(value)) {
        const newDataSource = dataSource.map((item) => ({
          ...item,
          [key]: value,
        }));

        onBatchModify?.(key, value, newDataSource);
      }
    },
    [dataSource, onBatchModify],
  );

  const tableColumns = useMemo(() => {
    const newColumns = [...handleRequiredTitle(columns)];
    if (showIndex) {
      newColumns.unshift({
        title: '序号',
        key: 'rowIndex',
        editable: false,
        width: 'rowIndex',
        render: (_: DataType, index: number | undefined) => {
          return (
            <Flex justify="center" title="">
              {(index ?? 0) + 1}
            </Flex>
          );
        },
      });
    }
    return updateTableColumns({
      originalColumns: newColumns,
      onBatchModifyColumn,
    });
  }, [columns, showIndex, onBatchModifyColumn]);

  const onScrollValidate = debounce(() => {
    /**开启了虚拟列表，且触发过表单校验时才会进行滚动时表单校验 */
    if (virtual && validateFlagRef.current) {
      void validateFields();
    }
  }, 200);

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      /**滚动性能优化处理 */
      onScroll(e);
      /**列表滚动时表单校验 */
      onScrollValidate();
    },
    [onScroll, onScrollValidate],
  );

  const newColumns = useMemo(() => {
    return formatColumns ? formatColumns(tableColumns) : tableColumns;
  }, [formatColumns, tableColumns]);

  const newDataSource = useMemo(() => {
    return formatDataSource ? formatDataSource(dataSource) : dataSource;
  }, [dataSource, formatDataSource]);

  useImperativeHandle(ref, () => ({
    validateFields,
    handleFormRow,
    getColumns: () => tableColumns as EditableTableColumnType<CommonRecord>[],
    getValidateErrors,
  }));

  return (
    <Table<DataType>
      columnsSetting={false}
      resizableHeader={false}
      className={cx(styles.editTable, className)}
      {...restProps}
      virtual={virtual}
      rowKey={rowKey}
      components={{
        body: {
          row: EditableTableRow,
          cell: CustomEditableTableCell,
        },
      }}
      summary={
        summaryData
          ? {
              summaryData,
              hasRowSelection: props.rowSelection ? true : false,
            }
          : undefined
      }
      dataSource={newDataSource}
      columns={newColumns as Array<TableColumnType<DataType>>}
      onRow={onTableRow}
      onScroll={handleScroll}
    />
  );
};

export const EditableTable = forwardRef(EditableTableComponent) as <
  DataType extends CommonRecord,
>(
  props: EditableTableProps<DataType>,
  ref: ForwardedRef<EditableTableRef>,
) => ReturnType<typeof EditableTableComponent>;

const useStyles = createStyles(({ css }) => ({
  editTable: css`
    .required_col {
      ::before {
        display: inline-block;
        margin-inline-end: 4px;
        color: #ff4d4f;
        font-size: 12px;
        font-family: SimSun, sans-serif;
        line-height: 1;
        content: '*';
      }
    }
  `,
}));
