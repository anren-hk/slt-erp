import { useCallback, useEffect, useState } from 'react';
import type {
  MouseEvent,
  HTMLAttributes,
  MouseEventHandler,
  TdHTMLAttributes,
} from 'react';
import type {
  FilterValue,
  SorterResult,
  TableCurrentDataSource,
  TablePaginationConfig,
} from 'antd/es/table/interface';
import { useStyles } from '../useStyles';
import type { TableProps } from 'antd';

type OnRowProps<T> = (
  data: T,
  index?: number,
) => HTMLAttributes<any> | TdHTMLAttributes<any>;

type OnChangeProps<T> = (
  pagination: TablePaginationConfig,
  filters: Record<string, FilterValue | null>,
  sorter: SorterResult<T> | SorterResult<T>[],
  extra: TableCurrentDataSource<T>,
) => void;

type RowClassNameFunctionType<T> = (
  record: T,
  index: number,
  indent: number,
) => string;

type RowClassNameProps<T> = string | RowClassNameFunctionType<T>;

type Props<T> = {
  autoRowClickStyle?: boolean;
  rowKey: TableProps<T>['rowKey'];
  dataSource?: T[];
  rowClassName?: RowClassNameProps<T>;
  needRowClickStyle?: boolean;
  onRow?: OnRowProps<T>;
  onChange?: OnChangeProps<T>;
};

/**行点击样式两种情况：
 * 1、上下表结构默认选中第一行；
 * 2、手动点击行时，也会有一个选中样式；
 */
export const useTableRowClicked = <T>(props: Props<T>) => {
  const {
    autoRowClickStyle = false,
    dataSource,
    rowKey,
    rowClassName: rowClassNameFromProps,
    needRowClickStyle = true,
    onRow: onRowFromProps,
    onChange: onChangeFromProps,
  } = props;

  const [selectedRowId, setSelectedRowId] = useState<
    string | number | undefined
  >(undefined);

  const { styles } = useStyles();

  const getRowKeyValue = useCallback(
    (record: T): string => {
      if (typeof rowKey === 'function') {
        return String(rowKey(record));
      }
      return String(record[rowKey as keyof T]);
    },
    [rowKey],
  );

  const handleSelectedFirstRow = useCallback(() => {
    const value = dataSource?.length
      ? getRowKeyValue(dataSource?.[0])
      : undefined;
    setSelectedRowId(value);
  }, [dataSource, getRowKeyValue]);

  useEffect(() => {
    /**默认选中第一行 */
    if (dataSource?.length && autoRowClickStyle) {
      handleSelectedFirstRow();
    } else {
      setSelectedRowId(undefined);
    }
  }, [autoRowClickStyle, dataSource?.length, handleSelectedFirstRow]);

  const onRow: OnRowProps<T> = useCallback(
    (data: T, index?: number) => {
      if (onRowFromProps) {
        const { onClick: tempOnClick, ...rest } = onRowFromProps(data, index);

        const onClick: MouseEventHandler = (e: MouseEvent<HTMLElement>) => {
          tempOnClick?.(e);
          const value = getRowKeyValue(data);
          setSelectedRowId(value);
        };

        return {
          onClick,
          ...rest,
        };
      } else {
        const onClick: MouseEventHandler = () => {
          const value = getRowKeyValue(data);
          setSelectedRowId(value);
        };

        return {
          onClick,
        };
      }
    },
    [getRowKeyValue, onRowFromProps],
  );

  const onChange: OnChangeProps<T> = useCallback(
    (
      pagination: TablePaginationConfig,
      filters: Record<string, FilterValue | null>,
      sorter: SorterResult<T> | SorterResult<T>[],
      extra: TableCurrentDataSource<T>,
    ) => {
      onChangeFromProps?.(pagination, filters, sorter, extra);
      setSelectedRowId(undefined);
    },
    [onChangeFromProps],
  );

  const rowClassName: RowClassNameProps<T> = useCallback(
    (record: T, index: number, indent: number) => {
      const value = getRowKeyValue(record);
      let tempClassName = '';
      if (value === selectedRowId && needRowClickStyle) {
        tempClassName = styles.rowClassName;
      }
      if (rowClassNameFromProps) {
        if (typeof rowClassNameFromProps === 'string') {
          return `${tempClassName} ${rowClassNameFromProps}`;
        } else {
          return `${tempClassName} ${rowClassNameFromProps?.(
            record,
            index,
            indent,
          )} `;
        }
      } else {
        return tempClassName;
      }
    },
    [
      getRowKeyValue,
      rowClassNameFromProps,
      selectedRowId,
      styles.rowClassName,
      needRowClickStyle,
    ],
  );

  return {
    onRow,
    onChange,
    rowClassName,
  };
};
