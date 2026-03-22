import { CloseCircleFilled, Form, Typography } from '@slt/base-ui';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { CustomFormulaForm, FormulaItem } from './type';

export const SortableItem = ({ data }: { data: FormulaItem }) => {
  const { uid, label } = data;

  const form = Form.useFormInstance<CustomFormulaForm>();

  const handleDelete = () => {
    const calculationFormula = form.getFieldValue(
      'calculationFormula',
    ) as FormulaItem[];
    form.setFieldValue(
      'calculationFormula',
      calculationFormula.filter((item) => item.uid !== uid),
    );
  };

  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id: uid,
    });

  const style = {
    transform: transform
      ? CSS.Transform.toString({
          ...transform,
          scaleX: 1,
        })
      : '',
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="group relative">
      <div
        {...attributes}
        {...listeners}
        tabIndex={-1}
        className="cursor-pointer rounded-sm bg-fill-tertiary px-xs py-xxs focus-visible:outline-none"
      >
        <Typography.Text>{label}</Typography.Text>
      </div>
      <CloseCircleFilled
        size={16}
        className="absolute right-[-6px] top-[-6px] z-10 hidden cursor-pointer text-error group-hover:block"
        onClick={handleDelete}
      />
    </div>
  );
};
