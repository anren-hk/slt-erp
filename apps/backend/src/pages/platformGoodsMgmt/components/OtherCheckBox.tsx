import React, { useState } from 'react';
import { Checkbox, Flex, Input, type CheckboxProps } from '@slt/base-ui';

interface OtherValue {
  check?: boolean;
  remark?: string;
}

interface PriceInputProps {
  id?: string;
  value?: OtherValue;
  onChange?: (value: OtherValue) => void;
}

export const OtherCheckBox: React.FC<PriceInputProps> = (props) => {
  const { id, value = {}, onChange } = props;
  const [check, setCheck] = useState(false);
  const [remark, setRemark] = useState('');

  const triggerChange = (changedValue: {
    check?: boolean;
    remark?: string;
  }) => {
    onChange?.({ check, remark, ...value, ...changedValue });
  };

  const onCheckboxChange: CheckboxProps['onChange'] = (e) => {
    setCheck(e.target.checked);
    triggerChange({ check: e.target.checked });
  };

  const onRemarkChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRemark(e.target.value);
    triggerChange({ remark: e.target.value });
  };

  return (
    <span id={id}>
      <Flex align="center">
        <Checkbox value={value.check || check} onChange={onCheckboxChange}>
          其他
        </Checkbox>
        <Input
          style={{ width: 300 }}
          value={value.remark || remark}
          onChange={onRemarkChange}
        />
      </Flex>
    </span>
  );
};
