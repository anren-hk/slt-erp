import { Flex, Form, msgWarn, Typography } from '@slt/base-ui';
import type { CustomFormulaForm, FormulaItem } from './type';
import { v4 as uuidv4 } from 'uuid';

const MAX_FIELD_COUNT = 10;

interface Props {
  fieldList: Required<Pick<FormulaItem, 'id' | 'label'>>[];
}

export const FieldArea = (props: Props) => {
  const { fieldList } = props;

  const form = Form.useFormInstance<CustomFormulaForm>();

  const handleAddFormulaField = (id: string, label: string) => {
    const calculationFormula = form.getFieldValue(
      'calculationFormula',
    ) as FormulaItem[];

    /**
     * 存在 id 的公式块，表示是字段而不是符号和自定义值
     */
    const fieldFormulaCount = calculationFormula.filter(
      (item) => !!item.id,
    ).length;

    if (fieldFormulaCount >= MAX_FIELD_COUNT) {
      msgWarn('最多支持选择' + MAX_FIELD_COUNT + '个字段参与公式计算');
      return;
    }

    form.setFieldValue('calculationFormula', [
      ...calculationFormula,
      { uid: uuidv4(), id, label },
    ]);
  };

  return (
    <div className="h-full overflow-y-auto px-base py-sm">
      <Flex gap={12} wrap="wrap">
        {fieldList.map((item) => (
          <Flex
            key={item.id}
            justify="center"
            className="w-[112px] cursor-pointer rounded-xs bg-fill-secondary px-xs py-xxs hover:bg-primary-bg hover:text-primary"
            onClick={() => handleAddFormulaField(item.id, item.label)}
          >
            <Typography.Text ellipsis={{ tooltip: true }}>
              {item.label}
            </Typography.Text>
          </Flex>
        ))}
      </Flex>
    </div>
  );
};
