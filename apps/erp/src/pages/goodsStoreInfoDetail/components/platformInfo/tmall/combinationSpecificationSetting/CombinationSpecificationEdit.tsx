import { Form, FormOutlined, Modal, msgError, Typography } from '@slt/base-ui';
import type { TmallDarwinSkuFormValues } from '../type';
import { CombinationSpecification } from './CombinationSpecification';
import { v4 as uuidv4 } from 'uuid';
import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { checkExistSameGroup } from '../utils';

interface Props {
  data: Extract<
    TmallDarwinSkuFormValues['productSpec'][number],
    { isGroup: true }
  >;
}

export const CombinationSpecificationEdit = ({ data }: Props) => {
  const tmForm = Form.useFormInstance<{
    categoryList: { label: string; value: string }[];
    productSpec: TmallDarwinSkuFormValues['productSpec'];
  }>();

  const categoryList = Form.useWatch('categoryList', tmForm);

  const categoryId = categoryList?.at(-1)?.value;

  const productSpec = Form.useWatch('productSpec', tmForm);

  const groupData = productSpec?.filter((item) => item.isGroup) ?? [];

  const [form] =
    Form.useForm<
      Extract<
        TmallDarwinSkuFormValues['productSpec'][number],
        { isGroup: true }
      >
    >();

  const handleAddItem = () => {
    const skuCombineContent = form.getFieldValue('skuCombineContent');

    form.setFieldValue('skuCombineContent', [
      ...skuCombineContent,
      { uid: uuidv4(), size: 1 },
    ]);
  };

  const handleDeleteItem = (targetId: string) => {
    const skuCombineContent = form.getFieldValue(
      'skuCombineContent',
    ) as Extract<
      TmallDarwinSkuFormValues['productSpec'][number],
      { isGroup: true }
    >['skuCombineContent'];

    form.setFieldValue(
      'skuCombineContent',
      skuCombineContent.filter((item) => item.uid !== targetId),
    );
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    const skuCombineContent = form.getFieldValue(
      'skuCombineContent',
    ) as Extract<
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

      form.setFieldValue('skuCombineContent', newData);
    }
  };

  const handleBeforeTrigger = () => {
    form.setFieldsValue(data);

    return true;
  };

  const handleOk = (cb: () => void) => {
    const currentData = form.getFieldsValue(true) as Extract<
      TmallDarwinSkuFormValues['productSpec'][number],
      { isGroup: true }
    >;

    const finalGroupData = groupData.map((item) => {
      if (item.uid === currentData.uid) {
        return currentData;
      }

      return item;
    });

    const [i1, i2] = checkExistSameGroup(finalGroupData);

    if (i1 !== -1 && i2 !== -1) {
      msgError(
        `已存在相同组合品【${finalGroupData[i1].name}】，请修改后再提交`,
      );

      return;
    }

    tmForm.setFieldValue(
      'productSpec',
      productSpec.map((item) => {
        if (item.uid === currentData.uid) {
          return currentData;
        }

        return item;
      }),
    );

    cb();
  };

  return (
    <Modal
      title="编辑组合"
      type="edit"
      size="l"
      trigger={
        <Typography.Link>
          <FormOutlined />
        </Typography.Link>
      }
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
    >
      <Form
        enableUnsavedWarning={false}
        form={form}
        className="h-[400px] overflow-y-auto"
      >
        <CombinationSpecification
          categoryId={categoryId!}
          onAddItem={handleAddItem}
          onDeleteItem={handleDeleteItem}
          onDragEnd={handleDragEnd}
        />
      </Form>
    </Modal>
  );
};
