import {
  CaretDownOutlined,
  CaretRightOutlined,
  CheckCircleOutlined,
  EyeOutlined,
  MinusCircleOutlined,
  ReloadOutlined,
  SettingOutlined,
  VerticalAlignTopOutlined,
} from '@ant-design/icons';
import type { DragEndEvent, DragOverEvent } from '@dnd-kit/core';
import DisabledContext from 'antd/es/config-provider/DisabledContext';
import { DndContext } from '@dnd-kit/core';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { TableProps } from 'antd';
import { Button, Flex, Modal, Table } from 'antd';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useModal } from '../../../hooks/useModal';
import type { TableColumnType } from '../../types';
import { DragHandle } from './DragHandle';
import { EditableCell } from './EditableCell';
import { EditableSortRow } from './EditableSortRow';
import { useStyles } from './useStyles';
import type { SettingDataType } from './type';
import {
  checkIsSameSettingData,
  convertColumnsToSettingData,
  flattenSettingData,
  generateOnlyKey,
  getKeysByOnlyKey,
  getNodeByParentKey,
  sortColumnsByOtherColumns,
  updateFixedWithCascade,
  updateNestedItems,
  updateVisibilityWithCascade,
  validateFixedColumns,
  validateShowTitle,
} from './utils';
import { msgWarn } from '../../../message/Message';
import { twMerge } from 'tailwind-merge';
import { isEqual } from 'lodash-es';

const defaultColumns = [
  {
    dataIndex: 'title',
    title: '列名',
  },
  {
    dataIndex: 'showTitle',
    title: '显示名',
    editable: true,
    type: 'input',
  },
  {
    dataIndex: 'fixed',
    title: '是否冻结',
    editable: true,
    type: 'switch',
  },
  {
    dataIndex: 'visible',
    title: '是否显示',
    editable: true,
    type: 'switch',
  },
];

interface Props<RecordType> {
  originalColumns: TableColumnType<RecordType>[];
  columns: TableColumnType<RecordType>[];
  footerLeftRender?: (
    columns: { key: string; title: string }[],
  ) => React.ReactNode;
  handleSave: (columns: SettingDataType[]) => void;
}

/**
 * 列设置：
 * - 操作列(fixed: right) 不能拖动 && 冻结
 * - 显示隐藏：子级全部隐藏则父级也隐藏；子级存在显示则父级显示
 * - 冻结：只能父级操作冻结，不能操作子级
 * - 置底：在操作列之前
 * - 排序：不能跨层级、不能在操作列之后
 */
export const ColumnsSetting = <RecordType,>(props: Props<RecordType>) => {
  const {
    originalColumns,
    columns: propsColumns,
    footerLeftRender,
    handleSave: handleSaveProps,
  } = props;

  const [dataSource, setDataSource] = useState<SettingDataType[]>([]);
  const [enableAutoScroll, setEnableAutoScroll] = useState(true);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  const { open, openModal, closeModal } = useModal();
  const { styles } = useStyles();

  const defaultColumnsNames = useMemo(() => {
    const flattenColumns = (
      columns: TableColumnType<RecordType>[],
    ): TableColumnType<RecordType>[] => {
      return columns.reduce((acc, col) => {
        acc.push(col);
        if (col.children && col.children.length > 0) {
          acc.push(...flattenColumns(col.children));
        }
        return acc;
      }, [] as TableColumnType<RecordType>[]);
    };

    const allColumns = flattenColumns(originalColumns);

    return allColumns.reduce(
      (prev, col) => {
        prev[col.key] = col.title as string;
        return prev;
      },
      {} as Record<string, string>,
    );
  }, [originalColumns]);

  const columnBaseList = useMemo(() => {
    return Object.entries(defaultColumnsNames).map(([key, title]) => ({
      key,
      title,
    }));
  }, [defaultColumnsNames]);

  const handleSave = useCallback((row: SettingDataType, key: string) => {
    setDataSource((prev) => {
      // 只处理支持的字段
      if (key !== 'showTitle' && key !== 'visible' && key !== 'fixed') {
        return prev;
      }

      if (key === 'showTitle') {
        return updateNestedItems(prev, (item) => {
          if (checkIsSameSettingData(item, row)) {
            return { ...item, showTitle: row.showTitle };
          }
          return item;
        });
      }

      if (key === 'visible') {
        return updateVisibilityWithCascade(prev, row);
      }

      if (key === 'fixed') {
        return updateFixedWithCascade(prev, row);
      }

      return prev;
    });
  }, []);

  const columns = useMemo(() => {
    const editableColumns = defaultColumns.map((col) => {
      if (!col.editable) {
        return {
          ...col,
          ellipsis: true,
        };
      }

      return {
        ...col,
        width: ['visible', 'fixed'].includes(col.dataIndex) ? 80 : undefined,
        onCell: (record: SettingDataType) => ({
          record,
          editable: col.editable,
          dataIndex: col.dataIndex,
          title: col.title,
          type: col.type,
          handleSave,
        }),
      };
    });

    return [
      {
        key: 'sort',
        align: 'center',
        width: 100,
        render: (_: unknown, record: SettingDataType) => {
          const { disableSort, columnTitleRender } = record.config ?? {};

          return (
            <div className="inline-flex items-center justify-end">
              {columnTitleRender
                ? columnTitleRender({ columns: columnBaseList })
                : null}
              <DragHandle disabled={!!disableSort} />
            </div>
          );
        },
      },
      ...editableColumns,
    ];
  }, [columnBaseList, handleSave]);

  const isOpenRef = useRef(false);
  useEffect(() => {
    if (open) {
      setDataSource((prevDataSource) => {
        if (isOpenRef.current) {
          // 主要是【自定义公式】操作时，会导致业务数据变更传入，会将操作重置
          const newDataSource = convertColumnsToSettingData(
            propsColumns,
            defaultColumnsNames,
          );

          return sortColumnsByOtherColumns(newDataSource, prevDataSource);
        }

        isOpenRef.current = true;
        return convertColumnsToSettingData(propsColumns, defaultColumnsNames);
      });
    }
  }, [open, propsColumns, defaultColumnsNames]);

  const handleDragOver = useCallback(({ over, delta }: DragOverEvent) => {
    if (delta.y < 0) {
      setEnableAutoScroll(true);

      return;
    }

    const { items = [] } = (over?.data.current?.sortable ?? {}) as {
      items?: string[];
    };

    const isBottom = items.at(-1) === over?.id;

    if (isBottom) {
      setEnableAutoScroll(false);
    } else {
      setEnableAutoScroll(true);
    }
  }, []);

  const handleDragEnd = useCallback(({ active, over }: DragEndEvent) => {
    if (active.id !== over?.id) {
      setDataSource((prevState) => {
        const { parentKey: activeParentKey, key: activeKey } = getKeysByOnlyKey(
          active.id as string,
        );
        const { parentKey: overParentKey, key: overKey } = getKeysByOnlyKey(
          (over?.id ?? '') as string,
        );

        const flattenList = flattenSettingData(prevState);
        const lastItem = flattenList.at(-1);

        let isLastOver = false;

        if (lastItem && over?.id) {
          // 根级数据拖拽到底部
          isLastOver =
            !activeParentKey.length &&
            isEqual(
              [...(lastItem.parentKey ?? []), lastItem.key],
              [...overParentKey, overKey],
            );
        }

        if (!isLastOver && !isEqual(activeParentKey, overParentKey)) {
          // 不允许跨父级拖拽，最后一列是分组时，需要特殊处理
          return prevState;
        }

        if (isLastOver) {
          // 根级拖拽到最后（只需要处理根级）
          const activeItem = prevState.find((item) => item.key === activeKey);
          const otherItems = prevState.filter((item) => item.key !== activeKey);
          const lastItem = prevState.at(-1);

          if (lastItem?.isFixedRight) {
            // 不能拖拽到【操作列】之后
            return prevState;
          }

          if (activeItem) {
            return [...otherItems, activeItem];
          }
        }

        // 它们是同一个父级，所以用其中一个查找就行
        const parentList = getNodeByParentKey(activeParentKey, prevState);

        if (!parentList) {
          return prevState;
        }

        // 在同一父级下进行排序
        const activeIndex = parentList.findIndex(
          (item) => item.key === activeKey,
        );
        const overIndex = parentList.findIndex((item) => item.key === overKey);

        if (activeIndex === -1 || overIndex === -1) {
          return prevState;
        }

        // 更新兄弟节点的顺序
        const newSiblings = arrayMove([...parentList], activeIndex, overIndex);

        // 递归更新数据源
        const updateDataSource = (
          items: SettingDataType[],
        ): SettingDataType[] => {
          return items.map((item) => {
            if (isEqual([...item.parentKey, item.key], activeParentKey)) {
              return { ...item, children: newSiblings };
            }
            if (item.children) {
              return { ...item, children: updateDataSource(item.children) };
            }
            return item;
          });
        };

        if (!activeParentKey.length) {
          // 如果是根级别的拖拽
          return newSiblings;
        }

        return updateDataSource(prevState);
      });
    }
  }, []);

  const components = useMemo(() => {
    return {
      body: {
        row: EditableSortRow,
        cell: EditableCell,
      },
    };
  }, []);

  const handleResetDefault = useCallback(() => {
    setDataSource(
      convertColumnsToSettingData(originalColumns, defaultColumnsNames),
    );
  }, [originalColumns, defaultColumnsNames]);

  const handleAllShow = useCallback(() => {
    setDataSource((prev) =>
      updateNestedItems(prev, (item) => {
        const { disableVisible = false } = item.config ?? {};
        if (disableVisible) {
          return item;
        }

        return { ...item, visible: true };
      }),
    );
  }, []);

  const handlePinnedOrBottom = useCallback(
    (position: 'pinned' | 'bottom') => {
      if (!selectedRowKeys.length) {
        msgWarn('请勾选数据');

        return;
      }

      // 置顶功能只对父节点有效
      setDataSource((prev) => {
        const needPinnedList = prev.filter(
          (item) => selectedRowKeys.includes(item.key) && !item.isFixedRight,
        );
        const otherList = prev.filter(
          (item) => !selectedRowKeys.includes(item.key) && !item.isFixedRight,
        );

        const fixedRightList = prev.filter((item) => item.isFixedRight);

        if (position === 'pinned') {
          return [...needPinnedList, ...otherList, ...fixedRightList];
        }

        return [...otherList, ...needPinnedList, ...fixedRightList];
      });
    },
    [selectedRowKeys],
  );

  const handleAllFixed = useCallback(() => {
    setDataSource((prev) =>
      updateNestedItems(prev, (item) => {
        const { disableFixed = false } = item.config ?? {};
        if (disableFixed) {
          return item;
        }

        return { ...item, fixed: true };
      }),
    );
  }, []);

  const handleAllCancelFixed = useCallback(() => {
    setDataSource((prev) =>
      updateNestedItems(prev, (item) => {
        const { disableFixed = false } = item.config ?? {};
        if (disableFixed) {
          return item;
        }

        return { ...item, fixed: false };
      }),
    );
  }, []);

  const handleOk = useCallback(() => {
    if (!validateShowTitle(dataSource)) {
      msgWarn('显示名不能为空');
      return;
    }

    if (!validateFixedColumns(dataSource)) {
      msgWarn('固定列需要从第一列开始连续');
      return;
    }

    handleSaveProps(dataSource);
    closeModal();
  }, [dataSource, handleSaveProps, closeModal]);

  // 获取所有可拖拽的项目ID（包括子项）
  const getAllDraggableItems = useCallback(
    (items: SettingDataType[]): string[] => {
      const result: string[] = [];
      items.forEach((item) => {
        result.push(generateOnlyKey(item));
        if (item.children) {
          result.push(...getAllDraggableItems(item.children));
        }
      });
      return result;
    },
    [],
  );

  const draggableItems = useMemo(
    () => getAllDraggableItems(dataSource),
    [dataSource, getAllDraggableItems],
  );

  // 判断当前列有没有children
  const hasAnyChildren = useMemo(() => {
    const checkChildren = (items: SettingDataType[]): boolean => {
      return items.some((item) => {
        if (item.children && item.children.length > 0) {
          return true;
        }
        return false;
      });
    };
    return checkChildren(dataSource);
  }, [dataSource]);

  return (
    <DisabledContext.Provider value={false}>
      <Button
        type="text"
        onClick={openModal}
        className={styles.columnsSettingBtn}
      >
        <SettingOutlined />
      </Button>
      <Modal
        maskClosable={false}
        title="列配置"
        width={680}
        open={open}
        footer={
          footerLeftRender
            ? (originNode) => {
                return (
                  <Flex gap={16} justify="space-between">
                    <Flex>{footerLeftRender(columnBaseList)}</Flex>
                    <Flex gap={8}>{originNode}</Flex>
                  </Flex>
                );
              }
            : undefined
        }
        cancelText="关闭"
        onOk={handleOk}
        onCancel={closeModal}
        afterClose={() => {
          setSelectedRowKeys([]);
          setDataSource([]);
        }}
      >
        <Flex
          gap={16}
          className={twMerge(styles.columnsSettingTable, 'w-full')}
        >
          <Flex className="w-0 flex-1">
            <DndContext
              modifiers={[restrictToVerticalAxis]}
              autoScroll={{
                enabled: enableAutoScroll,
                acceleration: 10,
                interval: 5,
                threshold: {
                  x: 0,
                  y: 0.2,
                },
              }}
              onDragOver={handleDragOver}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={draggableItems}
                strategy={verticalListSortingStrategy}
              >
                <Table<SettingDataType>
                  className="border border-solid border-fill-secondary"
                  columns={columns as TableProps<SettingDataType>['columns']}
                  components={components}
                  dataSource={dataSource}
                  pagination={false}
                  rowKey={(record) => generateOnlyKey(record)}
                  rowSelection={{
                    type: 'checkbox',
                    selectedRowKeys,
                    getCheckboxProps: (record) => {
                      return {
                        disabled: record.isChild || record.isFixedRight,
                      };
                    },
                    onChange(selectedRowKeys) {
                      setSelectedRowKeys(selectedRowKeys);
                    },
                  }}
                  expandable={
                    hasAnyChildren
                      ? {
                          expandIcon: ({ expanded, onExpand, record }) => {
                            if (record.children) {
                              return expanded ? (
                                <CaretDownOutlined
                                  className="text-base text-color-icon"
                                  onClick={(e) => onExpand(record, e)}
                                />
                              ) : (
                                <CaretRightOutlined
                                  className="text-base text-color-icon"
                                  onClick={(e) => onExpand(record, e)}
                                />
                              );
                            }
                            return (
                              <CaretRightOutlined className="invisible text-base" />
                            );
                          },
                        }
                      : undefined
                  }
                  scroll={{ y: 'calc(100vh - 340px)' }}
                />
              </SortableContext>
            </DndContext>
          </Flex>
          <Flex vertical gap={10} className="flex-none">
            <Button onClick={() => handlePinnedOrBottom('pinned')}>
              <VerticalAlignTopOutlined />
              置顶
            </Button>
            <Button onClick={() => handlePinnedOrBottom('bottom')}>
              <VerticalAlignTopOutlined className="rotate-180" />
              置底
            </Button>
            <Button onClick={handleAllFixed}>
              <CheckCircleOutlined />
              全部冻结
            </Button>
            <Button onClick={handleAllCancelFixed}>
              <MinusCircleOutlined />
              全部解冻
            </Button>
            <Button onClick={handleAllShow}>
              <EyeOutlined />
              全部显示
            </Button>
            <Button onClick={handleResetDefault}>
              <ReloadOutlined />
              还原配置
            </Button>
          </Flex>
        </Flex>
      </Modal>
    </DisabledContext.Provider>
  );
};
