import {
  Button,
  Flex,
  Form,
  GoodsImage,
  Modal,
  msgError,
  Typography,
} from '@slt/base-ui';
import type { TmallDarwinSkuFormValues } from '../type';
import { useMemo } from 'react';
import { CombinationSpecification } from './CombinationSpecification';
import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { v4 as uuidv4 } from 'uuid';
import { checkExistSameGroup } from '../utils';

interface Props {
  categoryId: string;
  /**
   * 用于确定当前的标准规格
   */
  data: TmallDarwinSkuFormValues['productSpec'][number];
  /**
   * 目前添加的所有组合规格
   */
  groupData: Extract<
    TmallDarwinSkuFormValues['productSpec'][number],
    { isGroup: true }
  >[];
  onSuccess: (
    list: Extract<
      TmallDarwinSkuFormValues['productSpec'][number],
      { isGroup: true }
    >[],
  ) => void;
}

export const CombinationSpecificationSetting = (props: Props) => {
  const { categoryId, data, groupData = [], onSuccess } = props;

  const [form] = Form.useForm<{
    list: Extract<
      TmallDarwinSkuFormValues['productSpec'][number],
      { isGroup: true }
    >[];
  }>();

  const standardSpec = useMemo(() => {
    if (data.isGroup) {
      return {
        name: data.skuCombineContent[0].cspu.label,
        cspuId: data.skuCombineContent[0].cspu.value,
        cspuImg: data.skuCombineContent[0].cspuImg,
      };
    }

    return data;
  }, [data]);

  const handleAddGroup = () => {
    const list = form.getFieldValue('list');

    form.setFieldsValue({
      list: [
        ...list,
        {
          uid: uuidv4(),
          isGroup: true,
          skuCombineContent: [
            {
              uid: uuidv4(),
              cspu: {
                value: standardSpec.cspuId,
                label: standardSpec.name,
              },
              cspuImg: standardSpec.cspuImg,
              size: 1,
            },
          ],
        },
      ],
    });
  };

  const handleDeleteGroup = (index: number) => {
    const list = form.getFieldValue('list') as Extract<
      TmallDarwinSkuFormValues['productSpec'][number],
      { isGroup: true }
    >[];

    form.setFieldsValue({
      list: list.filter((_, i) => i !== index),
    });
  };

  const handleAddItem = (index: number) => {
    const list = form.getFieldValue('list');

    form.setFieldValue(
      ['list', index, 'skuCombineContent'],
      [...list[index].skuCombineContent, { uid: uuidv4(), size: 1 }],
    );
  };

  const handleDeleteItem = (index: number, targetId: string) => {
    const list = form.getFieldValue('list') as Extract<
      TmallDarwinSkuFormValues['productSpec'][number],
      { isGroup: true }
    >[];

    form.setFieldValue(
      ['list', index, 'skuCombineContent'],
      list[index].skuCombineContent.filter((item) => item.uid !== targetId),
    );
  };

  const handleDragEnd = ({ active, over }: DragEndEvent, index: number) => {
    const skuCombineContent = form.getFieldValue([
      'list',
      index,
      'skuCombineContent',
    ]) as Extract<
      TmallDarwinSkuFormValues['productSpec'][number],
      { isGroup: true }
    >['skuCombineContent'];

    if (active.id !== over?.id) {
      const activeIndex = skuCombineContent.findIndex(
        (item) => item.uid === active?.id,
      );
      const overIndex = skuCombineContent.findIndex(
        (item) => item.uid === over?.id,
      );

      const newData = arrayMove([...skuCombineContent], activeIndex, overIndex);

      form.setFieldValue(['list', index, 'skuCombineContent'], newData);
    }
  };

  const handleBeforeTrigger = () => {
    // 筛选出当前标准规格下所有的组合
    const currentData = groupData.filter(
      (item) => item.skuCombineContent?.[0].cspu.value === standardSpec.cspuId,
    );

    form.setFieldsValue({
      list: currentData.length
        ? currentData
        : [
            {
              uid: uuidv4(),
              isGroup: true,
              skuCombineContent: [
                {
                  uid: uuidv4(),
                  cspu: {
                    value: standardSpec.cspuId,
                    label: standardSpec.name,
                  },
                  cspuImg: standardSpec.cspuImg,
                  size: 1,
                },
              ],
            },
          ],
    });

    return true;
  };

  const handleOk = (cb: () => void) => {
    const list = form.getFieldValue('list') as Extract<
      TmallDarwinSkuFormValues['productSpec'][number],
      { isGroup: true }
    >[];

    if (!list.length) {
      msgError('请至少添加一个组合');

      return;
    }

    if (
      list.some((item) => item.skuCombineContent.some((item) => !item.cspu))
    ) {
      msgError('创建失败，有组合未填写完整，请补全或删除后重试');

      return;
    }

    const [i1, i2] = checkExistSameGroup(list);

    if (i1 !== -1 && i2 !== -1) {
      msgError(`组合${i1 + 1}和组合${i2 + 1}的内容完全相同，请修改后再提交`);

      return;
    }

    onSuccess(list);

    cb();
  };

  return (
    <Modal
      title="设置组合售卖规格"
      type="edit"
      size="l"
      fixedMaxHeight
      trigger={
        <Typography.Link onClick={(e) => e.stopPropagation()}>
          {data.isGroup ? '编辑组合' : '设置组合'}
        </Typography.Link>
      }
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
    >
      <Flex vertical gap={12} className="h-full w-full">
        <Flex vertical gap={8}>
          <Flex gap={8}>
            <Typography.Text>当前标准规格</Typography.Text>
            <Typography.Text className="text-gold-6">
              提示：以当前标准规格创建组合时【组合明细+数量】不能完全一致
            </Typography.Text>
          </Flex>
          <Flex
            justify="space-between"
            align="center"
            className="rounded-sm bg-primary-bg px-sm py-xs"
          >
            <Flex gap={8} align="center">
              <GoodsImage
                src={standardSpec.cspuImg}
                width={48}
                height={48}
                className="object-cover"
                preview={false}
              />
              <Typography.Text>{standardSpec.name}</Typography.Text>
            </Flex>
            <Button type="primary" onClick={handleAddGroup}>
              创建组合
            </Button>
          </Flex>
        </Flex>
        <Flex className="h-0 flex-1 overflow-y-auto py-xxs pr-xxs">
          <Form enableUnsavedWarning={false} form={form} className="w-full">
            <Form.List name="list">
              {(fields) => {
                const list = form.getFieldValue('list') as Extract<
                  TmallDarwinSkuFormValues['productSpec'][number],
                  { isGroup: true }
                >[];

                return (
                  <Flex vertical gap={12}>
                    {fields.map((field) => {
                      return (
                        <CombinationSpecification
                          key={list[field.key].uid}
                          index={field.key}
                          categoryId={categoryId}
                          onDeleteGroup={() => handleDeleteGroup(field.key)}
                          onAddItem={() => handleAddItem(field.key)}
                          onDeleteItem={(targetId) =>
                            handleDeleteItem(field.key, targetId)
                          }
                          onDragEnd={(event) => handleDragEnd(event, field.key)}
                        />
                      );
                    })}
                  </Flex>
                );
              }}
            </Form.List>
          </Form>
        </Flex>
      </Flex>
    </Modal>
  );
};
