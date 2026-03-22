import { Input, Popover, Spin, Table, type InputRef } from '@slt/base-ui';
import { net } from '@slt/net';
import { bossBooksSearchFromGoodsBooksList, type BooksVO } from '@slt/services';
import { useDebounceFn } from 'ahooks';
import { createStyles } from 'antd-style';
import type { ReactNode, Ref, RefObject } from 'react';
import { useCallback, useRef, useState } from 'react';
import { useInput } from './useInput';
import { useSelectAndHoverRow } from './useSelectAndHoverRow';
import { useTableSelectColumns } from './useTableSelectColumns';

type Props = {
  popoverWidth?: number;
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number;
  suffix?: ReactNode;
  prefix?: ReactNode;
  inputRef?: RefObject<InputRef>;
  offset?: [number, number];
  onChange?: (value?: string) => void;
  onBlur?: (value?: string) => void;
  onSelect?: (value: string, selected: BooksVO) => void;
  isEditMode?: boolean;
  isBookType?: boolean;
};

export const IsbnTableSelect = (props: Props) => {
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
    isEditMode,
    isBookType,
  } = props;
  const { styles } = useStyles();

  const [open, setOpen] = useState<boolean>(false);

  const onOpenPopover = useCallback(() => {
    setOpen(true);
  }, []);

  const onClosePopover = useCallback(() => {
    setOpen(false);
  }, []);

  const [dataSource, setDataSource] = useState<BooksVO[]>([]);

  const [dataSourceLoading, setDataSourceLoading] = useState<boolean>(true);

  const { run: getDataSource } = useDebounceFn(
    async (params: { keyword?: string }) => {
      const { keyword } = params;
      if (keyword?.length) {
        setDataSourceLoading(true);
        const response = await net
          .fetch(bossBooksSearchFromGoodsBooksList({ keyWord: keyword }))
          .finally(() => {
            setDataSourceLoading(false);
          });
        if (response.success) {
          setDataSource(response.data ?? []);
        }
      }
    },
    { wait: 500 },
  );

  const onCleanDataSource = useCallback(() => {
    setDataSource([]);
  }, []);

  const tableRef = useRef(null);

  const { columns } = useTableSelectColumns();

  const {
    selectedRowKeyIndex,
    hoverRowKeyIndex,
    onMouseEnter,
    onMouseLeave,
    onSelectedRowKeyIndex,
    onHoverRowKeyIndex,
  } = useSelectAndHoverRow();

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
    isEditMode,
    isBookType,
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
      overlayInnerStyle={{
        width: popoverWidth,
      }}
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
            onRow={(record: BooksVO, index?: number) => {
              return {
                className:
                  styles.selectTableRow +
                  (hoverRowKeyIndex === undefined &&
                  index === selectedRowKeyIndex
                    ? ' bg-fill-tertiary'
                    : '') +
                  (hoverRowKeyIndex === index ? ' bg-fill-tertiary' : ''),
                onMouseEnter: (e) => {
                  onMouseEnter(index);
                },
                onMouseLeave: () => {
                  onMouseLeave();
                },
                onMouseDown: (e) => {
                  e.preventDefault();
                },
                onClick: (e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  inputRef?.current?.blur();
                  onSelected?.({ selected: record, index });
                },
              };
            }}
          />
        </Spin>
      }
      arrow={false}
    >
      <Input
        ref={inputRef}
        onChange={onInputChange}
        value={value}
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
