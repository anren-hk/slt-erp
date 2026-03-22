import { Flex, Form, InputNumber, Typography } from '@slt/base-ui';
import { maxInputPrice, negativeInputPrice } from '@slt/utils';
import type { CustomFormulaForm, FormulaItem } from './type';
import { isNil } from 'lodash-es';
import { v4 as uuidv4 } from 'uuid';
import { useState } from 'react';

export const CustomValue = () => {
  const form = Form.useFormInstance<CustomFormulaForm>();

  const [value, setValue] = useState<number | undefined>(undefined);

  const handleChangeValue = (value: number | string | null) => {
    setValue(isNil(value) ? undefined : Number(value));
  };

  const handleAddCustomValue = () => {
    if (!isNil(value)) {
      const formatValue = value.toFixed(4); // 四舍五入保留4位小数
      const numValue = Number(formatValue);

      const calculationFormula = form.getFieldValue(
        'calculationFormula',
      ) as FormulaItem[];
      form.setFieldValue('calculationFormula', [
        ...calculationFormula,
        {
          uid: uuidv4(),
          label: numValue.toString(),
        },
      ]);

      setValue(undefined);
    }
  };

  return (
    <Flex vertical gap={8} className="w-full">
      <Typography.Text>自定义数值</Typography.Text>
      <InputNumber
        style={{ width: '100%' }}
        placeholder="支持四位小数，回车添加"
        min={negativeInputPrice}
        max={maxInputPrice}
        precision={4}
        step={0.0001}
        value={value}
        onChange={handleChangeValue}
        onPressEnter={handleAddCustomValue}
      />
    </Flex>
  );
};
