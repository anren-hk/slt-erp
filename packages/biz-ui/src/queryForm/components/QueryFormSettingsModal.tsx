import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  Button,
  Modal,
  Switch,
  Flex,
  Table,
  type TableProps,
  EyeOutlined,
  HolderOutlined,
  VerticalAlignTopOutlined,
  ReloadOutlined,
  Form,
} from '@slt/base-ui';

import React, { useEffect, useMemo, useState, useCallback } from 'react';
import type { QueryFormListItem } from '../QueryForm.types';
import { getLabel } from '../hooks/useQueryFormSettings';
import type {
  LayoutConfigItem,
  NestedStructure,
  OrderStructure,
} from '@slt/base-ui';
import { msgWarn } from '@slt/base-ui';

import type { DragEndEvent, DragOverEvent } from '@dnd-kit/core';

interface QueryFormSettingsModalProps {
  visible: boolean;
  onCancel: () => void;
  onSave: (config: LayoutConfigItem) => void;
  list: QueryFormListItem[];
  initialConfig: LayoutConfigItem;
  id: string;
}

interface ConfigItem {
  key: string;
  label: string;
  visible: boolean;
  disabled: boolean; // 是否禁止切换显隐
}

// 拖拽手柄组件
const DragHandle = ({ disabled }: { disabled?: boolean }) => {
  return (
    <HolderOutlined
      style={{
        cursor: disabled ? 'not-allowed' : 'grab',
        color: disabled ? '#d9d9d9' : undefined,
      }}
    />
  );
};

// 可拖拽的表格行
const DraggableRow = (props: {
  ['data-row-key']: string;
  [property: string]: any;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: props['data-row-key'],
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    ...(isDragging ? { position: 'relative', zIndex: 9999 } : {}),
    height: 41,
  };

  return (
    <tr
      {...props}
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
    />
  );
};

export const QueryFormSettingsModal: React.FC<QueryFormSettingsModalProps> = ({
  visible,
  onCancel,
  onSave,
  list: originList,
  initialConfig,
  id,
}) => {
  const [items, setItems] = useState<ConfigItem[]>([]);

  const form = Form.useFormInstance();
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const list = useMemo(() => {
    return originList?.filter(
      (el) => !el.settingsConfig?.ignore && !el.formItemProps?.hidden,
    );
  }, [originList]);
  const [enableAutoScroll, setEnableAutoScroll] = useState(true);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
  );

  // 初始化数据
  useEffect(() => {
    if (visible) {
      const { columnsOrder = [], columnsHidden = [] } = initialConfig;
      const rawMap = new Map<string, QueryFormListItem>();
      list.forEach((item) => {
        if (item.key && !item.formItemProps?.hidden) {
          rawMap.set(item.key, item);
        }
      });

      const newItems: ConfigItem[] = [];
      const processedKeys = new Set<string>();
      // 1. 已排序的
      columnsOrder.forEach((order) => {
        const item = rawMap.get(order.key);
        if (item) {
          const isHidden = columnsHidden.some(
            (h) => h.key === order.key && h.value === true,
          );
          newItems.push({
            key: order.key,
            label: getLabel(item),
            visible: !isHidden,
            disabled: !!item.settingsConfig?.disabled,
          });
          processedKeys.add(order.key);
        }
      });

      // 2. 未排序的 (追加在后)
      list.forEach((item) => {
        if (item.key && !processedKeys.has(item.key)) {
          const isHidden = columnsHidden.some(
            (h) => h.key === item.key && h.value === true,
          );
          newItems.push({
            key: item.key,
            label: getLabel(item),
            visible: !isHidden,
            disabled: !!item.settingsConfig?.disabled,
          });
        }
      });

      setItems(newItems);
      setSelectedRowKeys([]);
    }
  }, [visible, list, initialConfig]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setItems((items) => {
        const oldIndex = items.findIndex((item) => item.key === active.id);
        const newIndex = items.findIndex((item) => item.key === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleToggle = useCallback((key: string, checked: boolean) => {
    setItems((current) =>
      current.map((item) =>
        item.key === key ? { ...item, visible: checked } : item,
      ),
    );
  }, []);

  // 置顶
  const handlePinToTop = useCallback(() => {
    if (!selectedRowKeys.length) {
      msgWarn('请勾选数据');
      return;
    }

    setItems((prev) => {
      const selected = prev.filter((item) =>
        selectedRowKeys.includes(item.key),
      );
      const others = prev.filter((item) => !selectedRowKeys.includes(item.key));
      return [...selected, ...others];
    });
  }, [selectedRowKeys]);

  // 置底
  const handlePinToBottom = useCallback(() => {
    if (!selectedRowKeys.length) {
      msgWarn('请勾选数据');
      return;
    }

    setItems((prev) => {
      const selected = prev.filter((item) =>
        selectedRowKeys.includes(item.key),
      );
      const others = prev.filter((item) => !selectedRowKeys.includes(item.key));
      return [...others, ...selected];
    });
  }, [selectedRowKeys]);

  // 全部显示
  const handleShowAll = useCallback(() => {
    setItems((prev) =>
      prev.map((item) => ({
        ...item,
        visible: item.disabled ? item.visible : true,
      })),
    );
  }, []);

  // 还原配置
  const handleReset = useCallback(() => {
    const newItems = list
      .filter((item) => !!item.key)
      .map((item) => ({
        key: item.key!,
        label: getLabel(item),
        visible: !item.formItemProps?.hidden,
        disabled: !!item.settingsConfig?.disabled,
      }));
    setItems(newItems);
    setSelectedRowKeys([]);
  }, [list]);

  const handleSave = () => {
    const columnsOrder: OrderStructure[] = items.map((item) => ({
      key: item.key,
    }));

    const columnsHidden: NestedStructure<boolean>[] = items
      .filter((item) => !item.visible)
      .map((item) => ({ key: item.key, value: true }));

    // 计算最终需要重置的隐藏项（包含显式隐藏和因依赖而隐式隐藏的项）
    const finalHiddenKeys = new Set<string>(columnsHidden.map((c) => c.key));

    const resetColumns = list?.reduce<
      (string | number | (string | number)[])[]
    >((acc, el) => {
      if (finalHiddenKeys.has(el.key ?? '')) {
        // 1. 优先使用配置的 groupFields
        if (el.settingsConfig?.groupFields?.length) {
          acc.push(...el.settingsConfig.groupFields);
        }
        // 2. 回退到 formItemProps.name
        else if (el.formItemProps?.name) {
          acc.push(el.formItemProps.name);
        }
      }
      return acc;
    }, []);

    //将隐藏的表单项reset一下
    if (resetColumns?.length) {
      form?.resetFields(resetColumns);
    }

    onSave({
      type: 'form',
      columnsOrder,
      columnsHidden,
    });
  };

  const columns: TableProps<ConfigItem>['columns'] = [
    {
      key: 'sort',
      width: 60,
      align: 'center',
      render: () => <DragHandle />,
    },
    {
      title: '查询条件名称',
      dataIndex: 'label',
      key: 'label',
      ellipsis: true,
      width: 'action',
    },
    {
      title: '是否显示',
      dataIndex: 'visible',
      key: 'visible',
      width: 100,
      align: 'center',
      render: (_, record) => (
        <Switch
          size="small"
          checked={record.visible}
          disabled={record.disabled}
          onChange={(checked) => handleToggle(record.key, checked)}
        />
      ),
    },
  ];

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

  return (
    <Modal
      type="edit"
      title="查询条件配置"
      open={visible}
      onCancel={onCancel}
      onOk={handleSave}
      size="l"
      okText="确定"
      cancelText="取消"
      afterClose={() => {
        setSelectedRowKeys([]);
        setItems([]);
      }}
    >
      <Flex gap={16} className="w-full">
        <Flex className="w-0 flex-1">
          <DndContext
            sensors={sensors}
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
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={items.map((i) => i.key)}
              strategy={verticalListSortingStrategy}
            >
              <Table<ConfigItem>
                className="border border-solid border-fill-secondary"
                columns={columns}
                dataSource={items}
                id={id}
                rowKey="key"
                pagination={false}
                components={{
                  body: {
                    row: DraggableRow,
                  },
                }}
                rowSelection={{
                  type: 'checkbox',
                  selectedRowKeys,
                  getCheckboxProps: (record) => ({
                    disabled: record.disabled,
                  }),
                  onChange: (selectedRowKeys) => {
                    setSelectedRowKeys(selectedRowKeys);
                  },
                }}
                scroll={{ y: 'calc(100vh - 400px)' }}
              />
            </SortableContext>
          </DndContext>
        </Flex>
        <Flex vertical gap={10} className="flex-none">
          <Button onClick={handlePinToTop}>
            <VerticalAlignTopOutlined />
            置顶
          </Button>
          <Button onClick={handlePinToBottom}>
            <VerticalAlignTopOutlined className="rotate-180" />
            置底
          </Button>
          <Button onClick={handleShowAll}>
            <EyeOutlined />
            全部显示
          </Button>
          <Button onClick={handleReset}>
            <ReloadOutlined />
            还原配置
          </Button>
        </Flex>
      </Flex>
    </Modal>
  );
};
