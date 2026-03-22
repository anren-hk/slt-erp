import { useMemo } from 'react';
import clsx from 'clsx';
import { DndContext } from '@dnd-kit/core';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Checkbox,
  DeleteOutlined,
  Flex,
  MenuOutlined,
  ShareAltOutlined,
  Space,
  Spin,
  TypographyV2,
} from '@slt/base-ui';
import type { DraggableListNodeProps } from '../types';
import { useQuerySchemeContext } from '../hooks/useQuerySchemeContext';
import { QuerySchemeType } from '../constants';

/**我的查询方案 */
export const MyQuerySchemeList = () => {
  const {
    mySchemeList,
    isMyQuerySchemeLoading,
    onShowQueryScheme,
    onSortQueryScheme,
    onDelQueryScheme,
    onShareQueryScheme,
  } = useQuerySchemeContext();

  const myQuerySchemeList = useMemo(() => {
    return mySchemeList?.filter(
      (item) =>
        (item.systemFlag as QuerySchemeType) === QuerySchemeType.自定义查询方案,
    );
  }, [mySchemeList]);

  return (
    <Spin spinning={isMyQuerySchemeLoading}>
      <Flex className="pb-base" vertical gap={8}>
        {myQuerySchemeList?.length > 0 ? (
          <DndContext
            modifiers={[restrictToVerticalAxis]}
            onDragEnd={onSortQueryScheme}
          >
            <SortableContext
              items={myQuerySchemeList.map((item) => item.id)}
              strategy={verticalListSortingStrategy}
            >
              {myQuerySchemeList.map((item) => {
                return (
                  <DraggableListNode
                    key={item.id}
                    item={item}
                    onShowQueryScheme={onShowQueryScheme}
                    onDelQueryScheme={onDelQueryScheme}
                    onShareQueryScheme={onShareQueryScheme}
                  />
                );
              })}
            </SortableContext>
          </DndContext>
        ) : (
          <TypographyV2.Text className="pl-sm text-description">
            暂无查询方案
          </TypographyV2.Text>
        )}
      </Flex>
    </Spin>
  );
};

const DraggableListNode = (props: DraggableListNodeProps) => {
  const { item, onShowQueryScheme, onDelQueryScheme, onShareQueryScheme } =
    props;
  const {
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
    setNodeRef,
    setActivatorNodeRef,
  } = useSortable({
    id: item.id,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    ...(isDragging ? { position: 'relative', zIndex: 9999 } : {}),
  } as React.CSSProperties;

  return (
    <Flex
      style={style}
      ref={setNodeRef}
      {...attributes}
      justify="space-between"
      align="center"
      className={clsx('rounded-sm px-sm', item.showFlag ? 'bg-primary-bg' : '')}
    >
      <Checkbox
        checked={!!item.showFlag}
        onChange={(e) => {
          onShowQueryScheme(item.id, Number(e.target.checked));
        }}
      >
        {item.schemeName}
      </Checkbox>
      <Space className="pl-xs text-base text-description">
        <DeleteOutlined
          className="cursor-pointer hover:text-primary"
          title="删除方案"
          onClick={() => onDelQueryScheme(item.id)}
        />
        <ShareAltOutlined
          className="cursor-pointer hover:text-primary"
          title="共享给他人"
          onClick={() => onShareQueryScheme(item)}
        />
        <MenuOutlined
          title="拖动排序"
          style={{ cursor: 'move' }}
          className="hover:text-primary"
          ref={setActivatorNodeRef}
          {...listeners}
        />
      </Space>
    </Flex>
  );
};
