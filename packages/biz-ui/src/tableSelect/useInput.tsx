import { useEffect, useState, useCallback } from 'react';
import type { CommonRecord } from '@slt/base-utils';

type Option = {
  label: string;
  value: string;
};

type FieldNames = {
  label: string;
  value: string;
};

type Props = {
  open: boolean;
  value?: Option;
  selectedRowKeyIndex?: number;
  hoverRowKeyIndex?: number;
  dataSourceLoading?: boolean;
  dataSource?: CommonRecord[];
  tableRef?: React.RefObject<any>;
  onSelectedRowKeyIndex: (index?: number) => void;
  onHoverRowKeyIndex: (index?: number) => void;
  onCleanDataSource: () => void;
  onOpenPopover: () => void;
  onClosePopover: () => void;
  getDataSource: (params: { searchKey?: string }) => void;
  onChange?: (value?: Option) => void;
  onSelect?: (value: Option, selected: CommonRecord) => void;
  onBlur?: (value?: Option) => void;
  fieldNames?: FieldNames;
};

export const useInput = (props: Props) => {
  const {
    open,
    value,
    selectedRowKeyIndex,
    hoverRowKeyIndex,
    dataSourceLoading,
    tableRef,
    dataSource,
    fieldNames = { label: 'label', value: 'value' },
    onSelectedRowKeyIndex,
    onHoverRowKeyIndex,
    onCleanDataSource,
    onOpenPopover,
    onClosePopover,
    getDataSource,
    onChange,
    onSelect,
    onBlur,
  } = props;

  const [inputValue, setInputValue] = useState<string>('');

  /** Input输入框的onChange回调 */
  const onInputChange = useCallback(
    (e: { target: { value: string }; type?: string }) => {
      if (e.type === 'change' || e.type === 'click') {
        const value = e.target?.value?.replace(/^\s+/, '');
        setInputValue(value);

        if (value.length) {
          onSelectedRowKeyIndex(0);
          if (!open) {
            onCleanDataSource();
            onOpenPopover();
          }

          getDataSource({
            searchKey: value,
          });
        } else {
          onClosePopover();
        }
      }
    },
    [
      open,
      onSelectedRowKeyIndex,
      onCleanDataSource,
      onOpenPopover,
      onClosePopover,
      getDataSource,
    ],
  );

  const onSelected = useCallback(
    (params: { selected: CommonRecord; index?: number }) => {
      const selectedValue: Option = {
        label: params.selected?.[fieldNames.label],
        value: params.selected?.[fieldNames.value],
      };
      onSelect?.(selectedValue, params.selected);
      onChange?.(selectedValue);
      onClosePopover();
    },
    [onChange, onClosePopover, onSelect, fieldNames],
  );

  const onInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      const oldIndex =
        hoverRowKeyIndex === undefined ? selectedRowKeyIndex : hoverRowKeyIndex;
      if (!dataSourceLoading) {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (oldIndex !== undefined && oldIndex - 1 >= 0) {
            onSelectedRowKeyIndex(oldIndex - 1);
          }
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (oldIndex === undefined) {
            onSelectedRowKeyIndex(0);
          } else if (oldIndex + 1 <= (dataSource?.length || 0) - 1) {
            onSelectedRowKeyIndex(oldIndex + 1);
          }
        } else if (e.key === 'Enter') {
          if (oldIndex !== undefined && dataSource?.[oldIndex]) {
            onSelected({
              selected: dataSource[oldIndex],
              index: oldIndex,
            });
          }
        }
      }
    },
    [
      dataSource,
      dataSourceLoading,
      hoverRowKeyIndex,
      onSelectedRowKeyIndex,
      onSelected,
      selectedRowKeyIndex,
    ],
  );

  const onFocusInput = useCallback(async () => {
    if (value || inputValue) {
      onSelectedRowKeyIndex(0);
      onHoverRowKeyIndex(undefined);
      onCleanDataSource();
      onOpenPopover();
      getDataSource({
        searchKey: inputValue,
      });
    }
  }, [
    value,
    inputValue,
    onSelectedRowKeyIndex,
    onHoverRowKeyIndex,
    onCleanDataSource,
    onOpenPopover,
    getDataSource,
  ]);

  const onBlurInput = useCallback(() => {
    onBlur?.(value);
    onClosePopover();
  }, [onClosePopover, onBlur, value]);

  return {
    onInputChange,
    onInputKeyDown,
    onFocusInput,
    onBlurInput,
    onSelected,
  };
};
