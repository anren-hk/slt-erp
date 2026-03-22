import { Input, Popover, Spin, Table } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useDebounceFn } from 'ahooks';
import { createStyles } from 'antd-style';
import { useCallback, useRef, useState } from 'react';
import type { TableSelectProps } from './types';
import { useInput } from './useInput';
import { useSelectAndHoverRow } from './useSelectAndHoverRow';
import { useTableSelectColumns } from './useTableSelectColumns';

export const TableSelect = (props: TableSelectProps) => {
  const {
    popoverWidth = 600,
    offset = [-30, 8],
    placeholder = '请输入',
    value,
    inputRef,
    maxLength,
    disabled,
    suffix,
    prefix,
    onChange: onChangeFromProps,
    onSelect: onSelectFromProps,
    onBlur: onBlurFromProps,
    fetchDataSource,
    fieldNames = { label: 'label', value: 'value' },
  } = props;

  const { styles } = useStyles();
  const [open, setOpen] = useState<boolean>(false);
  const [dataSource, setDataSource] = useState<CommonRecord[]>([]);
  const [dataSourceLoading, setDataSourceLoading] = useState<boolean>(true);
  const tableRef = useRef<any>(null);
  const { columns } = useTableSelectColumns();

  const { run: getDataSource } = useDebounceFn(
    async (params: { searchKey?: string }) => {
      const { searchKey } = params;
      if (searchKey) {
        setDataSourceLoading(true);
        try {
          const response = await fetchDataSource({ searchKey });
          if (response.success) {
            setDataSource(response.data ?? []);
          }
        } finally {
          setDataSourceLoading(false);
        }
      }
    },
    { wait: 500 },
  );

  const {
    selectedRowKeyIndex,
    hoverRowKeyIndex,
    onMouseEnter,
    onMouseLeave,
    onSelectedRowKeyIndex,
    onHoverRowKeyIndex,
  } = useSelectAndHoverRow();

  const onOpenPopover = useCallback(() => {
    setOpen(true);
  }, []);

  const onClosePopover = useCallback(() => {
    setOpen(false);
  }, []);

  const onCleanDataSource = useCallback(() => {
    setDataSource([]);
  }, []);

  const {
    onInputChange,
    onInputKeyDown,
    onFocusInput,
    onBlurInput,
    onSelected,
  } = useInput({
    open,
    value,
    tableRef,
    selectedRowKeyIndex,
    hoverRowKeyIndex,
    dataSourceLoading,
    dataSource,
    fieldNames,
    onChange: onChangeFromProps,
    onSelect: onSelectFromProps,
    onBlur: onBlurFromProps,
    onSelectedRowKeyIndex,
    onHoverRowKeyIndex,
    onCleanDataSource,
    onOpenPopover,
    onClosePopover,
    getDataSource,
  });

  return (
    <Popover
      getPopupContainer={(trigger) => trigger.parentNode as HTMLElement}
      align={{ offset }}
      open={open}
      overlayInnerStyle={{ width: popoverWidth }}
      title="图书信息"
      placement="bottomLeft"
      autoAdjustOverflow={false}
      content={
        <Spin spinning={dataSourceLoading}>
          <Table
            id="tableSelect"
            size="small"
            columns={columns}
            dataSource={dataSource}
            scroll={{ y: 400, x: '100%', scrollToFirstRowOnChange: true }}
            ref={tableRef}
            pagination={false}
            loading={dataSourceLoading}
            resizableHeader={false}
            onRow={(record: CommonRecord, index?: number) => ({
              className:
                styles.selectTableRow +
                (hoverRowKeyIndex === undefined && index === selectedRowKeyIndex
                  ? ' bg-fill-tertiary'
                  : '') +
                (hoverRowKeyIndex === index ? ' bg-fill-tertiary' : ''),
              onMouseEnter: () => onMouseEnter(index),
              onMouseLeave: onMouseLeave,
              onMouseDown: (e) => e.preventDefault(),
              onClick: (e) => {
                e.preventDefault();
                e.stopPropagation();
                onSelected({ selected: record, index });
              },
            })}
          />
        </Spin>
      }
      arrow={false}
    >
      <Input
        ref={inputRef}
        onChange={onInputChange}
        value={value?.label}
        placeholder={placeholder}
        disabled={disabled}
        allowClear
        maxLength={maxLength}
        showCount={maxLength ? true : false}
        onKeyDown={onInputKeyDown}
        onFocus={onFocusInput}
        suffix={suffix}
        prefix={prefix}
        onBlur={onBlurInput}
      />
    </Popover>
  );
};

const useStyles = createStyles(({ css }) => ({
  selectTableRow: css`
    cursor: pointer;
    &.ant-table-row {
      .ant-table-cell-hover {
        background-color: transparent !important;
      }
      .ant-table-cell-ellipsis {
        overflow: hidden;
        div {
          text-overflow: ellipsis;
          overflow: hidden;
        }
      }
    }
  `,
}));
