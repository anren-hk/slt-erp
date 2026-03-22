import { useState, useCallback, type Ref } from 'react';
import type { BooksVO } from '@slt/services';
import type { DebouncedFunc } from 'lodash-es';
import { Flex, InfoCircleFilled, Modal, Typography } from '@slt/base-ui';

type Props = {
  open: boolean;
  value?: string;
  selectedRowKeyIndex?: number;
  hoverRowKeyIndex?: number;
  dataSourceLoading?: boolean;
  dataSource?: BooksVO[];
  tableRef?: React.RefObject<any>;
  onSelectedRowKeyIndex: (index?: number) => void;
  onHoverRowKeyIndex: (index?: number) => void;
  onCleanDataSource: () => void;
  onOpenPopover: () => void;
  onClosePopover: () => void;
  getDataSource: DebouncedFunc<(params: { keyword?: string }) => Promise<void>>;
  onChange?: (value?: string) => void;
  onSelect?: (value: string, selected: BooksVO) => void;
  onBlur?: (value?: string) => void;
  isEditMode?: boolean;
  isBookType?: boolean;
};

const SELECTED_MODAL_CONTENT = [
  '商品图书属性中的所有字段',
  '基础信息-选品市场分类',
  '商品的主图、详情图',
];

const { Text } = Typography;

export const useInput = (props: Props) => {
  const {
    open,
    value,
    selectedRowKeyIndex,
    hoverRowKeyIndex,
    dataSourceLoading,
    tableRef,
    dataSource,
    isEditMode,
    isBookType,
    onSelectedRowKeyIndex,
    onHoverRowKeyIndex,
    onCleanDataSource,
    onOpenPopover,
    onClosePopover,
    onBlur: onBlurFromProps,
    getDataSource,
    onChange: onChangeFromProps,
    onSelect: onSelectFromProps,
  } = props;

  const [inputValue, setInputValue] = useState<string>();

  /** Input输入框的onChange回调 */
  const onInputChange = useCallback(
    (e: { target: { value: string }; type?: string }) => {
      if (e.type === 'change' || e.type === 'click') {
        const value = e.target?.value?.replace(/^\s+/, '');
        onChangeFromProps?.(value.length ? value : undefined);
        setInputValue(value);
        // if (disabled || selectedDisabled) {
        //   return;
        // }
        if (value.length) {
          onSelectedRowKeyIndex(0);
          if (!open) {
            onCleanDataSource();
            onOpenPopover();
          }

          getDataSource({
            keyword: value,
          });
        } else {
          onClosePopover();
        }
      }
    },
    [
      open,
      onSelectedRowKeyIndex,
      onChangeFromProps,
      onCleanDataSource,
      onOpenPopover,
      onClosePopover,
      getDataSource,
    ],
  );

  const onScrollToNewIndex = useCallback(
    (params: {
      newIndex: number;
      upOrDown?: 'up' | 'down';
      scrollTo?: number;
    }) => {
      const { newIndex, upOrDown = 'down', scrollTo } = params; // 选中上一行
      const element = tableRef?.current?.nativeElement as HTMLDivElement;
      const scrollElement = element?.getElementsByClassName('')[0];
      if (scrollTo) {
        scrollElement?.scrollTo({
          top: scrollTo,
        });
      } else {
        const top =
          (scrollElement?.scrollTop ?? 0) + (upOrDown === 'up' ? -39 : 39);
        scrollElement?.scrollTo({
          top,
        });
      }

      onSelectedRowKeyIndex(newIndex);
      onHoverRowKeyIndex(undefined);
    },
    [onSelectedRowKeyIndex, onHoverRowKeyIndex, tableRef],
  );

  const handleSelected = useCallback(
    (params: { selected: BooksVO; index?: number }) => {
      if (onSelectFromProps) {
        onSelectFromProps(params.selected?.isbn, params.selected);
      }

      onChangeFromProps?.(params.selected?.isbn);

      onClosePopover();
    },
    [onChangeFromProps, onClosePopover, onSelectFromProps],
  );

  const onBlurInput = useCallback(() => {
    onBlurFromProps?.(value);
    onClosePopover();
  }, [onClosePopover, onBlurFromProps, value]);

  const onSelected = useCallback(
    (params: { selected: BooksVO; index?: number }) => {
      if (isEditMode && isBookType) {
        Modal.confirm({
          icon: <InfoCircleFilled style={{ color: '#1677ff' }} />,
          title: '确定修改引用的标品吗？将使用新标品更新商品的以下信息：',
          width: '640px',
          content: (
            <Flex vertical className="mb-xxs mt-xs">
              {SELECTED_MODAL_CONTENT.map((item, index) => (
                <Flex key={index}>
                  <Text className="text-sm text-warning">
                    {index + 1}、{item}
                  </Text>
                </Flex>
              ))}
              <Text type="secondary" className="mt-xxs text-sm">
                注：图书关键属性将使用标品信息覆盖，其余字段标品未维护时，保留商品上的原有信息
              </Text>
            </Flex>
          ),
          onOk: () => {
            handleSelected(params);
          },
        });
      } else {
        handleSelected(params);
      }
    },
    [handleSelected, isEditMode, isBookType],
  );

  const onInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      const oldIndex =
        hoverRowKeyIndex === undefined ? selectedRowKeyIndex : hoverRowKeyIndex;
      if (!dataSourceLoading) {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (oldIndex === undefined) {
            //
          } else if (oldIndex - 1 >= 0) {
            onScrollToNewIndex({ newIndex: oldIndex - 1, upOrDown: 'up' });
          }
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (oldIndex === undefined) {
            onScrollToNewIndex({ newIndex: 0, scrollTo: 0 });
          } else if (oldIndex + 1 <= (dataSource?.length || 0) - 1) {
            onScrollToNewIndex({ newIndex: oldIndex + 1 });
          }
        } else if (e.key === 'Enter') {
          if (oldIndex !== undefined && dataSource?.[oldIndex]) {
            onSelected({
              selected: dataSource?.[oldIndex],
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
      onScrollToNewIndex,
      onSelected,
      selectedRowKeyIndex,
    ],
  );

  const onFocusInput = useCallback(() => {
    // if (disabled || selectedDisabled) {
    //   return;
    // }
    if (value || inputValue) {
      onSelectedRowKeyIndex(0);
      onHoverRowKeyIndex(undefined);
      onCleanDataSource();
      onOpenPopover();
      getDataSource({
        keyword: value || inputValue,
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

  return {
    onInputChange,
    onInputKeyDown,
    onFocusInput,
    onBlurInput,
    onSelected,
  };
};
