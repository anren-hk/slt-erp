import { DndContext, type DragEndEvent } from '@dnd-kit/core';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Flex, Form, Input, Typography } from '@slt/base-ui';
import { CombinationItem } from './CombinationItem';
import { CombinationSortableItem } from './CombinationSortableItem';
import type { TmallDarwinSkuFormValues } from '../type';
import { useEffect, useRef } from 'react';
import { generateCombinationName } from '../utils';

interface Props {
  index?: number;
  categoryId: string;
  onAddItem: () => void;
  onDeleteItem: (targetId: string) => void;
  onDragEnd: (event: DragEndEvent) => void;
  onDeleteGroup?: () => void;
}

export const CombinationSpecification = (props: Props) => {
  const {
    index,
    categoryId,
    onAddItem,
    onDeleteItem,
    onDeleteGroup,
    onDragEnd,
  } = props;

  const isEditNameRef = useRef(false);

  const isFormList = index !== undefined;

  const form = Form.useFormInstance();
  const skuCombineContent = Form.useWatch(
    isFormList ? ['list', index, 'skuCombineContent'] : 'skuCombineContent',
    form,
  ) as Extract<
    TmallDarwinSkuFormValues['productSpec'][number],
    { isGroup: true }
  >['skuCombineContent'];

  useEffect(() => {
    if (!isEditNameRef.current && skuCombineContent?.length) {
      form.setFieldValue(
        isFormList ? ['list', index, 'name'] : 'name',
        generateCombinationName(
          skuCombineContent.map((item) => ({
            name: item.cspu?.label,
            size: item.size,
          })),
        ),
      );
    }
  }, [skuCombineContent]);

  return (
    <Flex
      vertical
      className="w-full rounded-t-sm border border-solid border-border"
    >
      <Flex
        justify="space-between"
        align="center"
        className="bg-fill-secondary px-base py-sm"
      >
        <Flex gap={8} align="center">
          <Typography.Text>组合{isFormList ? index + 1 : ''}</Typography.Text>
          <Form.Item
            className="!mb-0 w-[500px]"
            name={isFormList ? [index, 'name'] : 'name'}
          >
            <Input
              maxLength={100}
              showCount
              placeholder="请输入组合标题"
              disabled
              onChange={() => (isEditNameRef.current = true)}
            />
          </Form.Item>
        </Flex>
        {onDeleteGroup ? (
          <Typography.Link onClick={onDeleteGroup}>删除组合</Typography.Link>
        ) : null}
      </Flex>
      <Flex vertical gap={8} className="px-base py-sm">
        <Form.List
          name={isFormList ? [index, 'skuCombineContent'] : 'skuCombineContent'}
        >
          {(fields) => {
            const [_, ...restFields] = fields;

            const items = (form.getFieldValue(
              isFormList
                ? ['list', index, 'skuCombineContent']
                : 'skuCombineContent',
            ) || []) as Extract<
              TmallDarwinSkuFormValues['productSpec'][number],
              { isGroup: true }
            >['skuCombineContent'];

            return (
              <Flex vertical gap={8}>
                <CombinationItem index={0} disabled categoryId={categoryId} />
                <DndContext
                  modifiers={[restrictToVerticalAxis]}
                  onDragEnd={onDragEnd}
                >
                  <Flex vertical gap={8}>
                    <SortableContext
                      items={items.map((i) => i.uid)}
                      strategy={verticalListSortingStrategy}
                    >
                      {restFields.map((item) => (
                        <Flex key={items[item.key].uid}>
                          <CombinationSortableItem
                            uid={items[item.key].uid}
                            onDelete={() => onDeleteItem(items[item.key].uid)}
                          >
                            <CombinationItem
                              index={item.key}
                              categoryId={categoryId}
                              disabledValues={items.map((i) => i.cspu?.value)}
                            />
                          </CombinationSortableItem>
                        </Flex>
                      ))}
                    </SortableContext>
                  </Flex>
                </DndContext>
              </Flex>
            );
          }}
        </Form.List>
        <Typography.Link onClick={onAddItem}>添加组合明细</Typography.Link>
      </Flex>
    </Flex>
  );
};
