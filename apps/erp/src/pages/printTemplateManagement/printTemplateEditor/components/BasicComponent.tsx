import { Button, InputNumber, Radio, Select } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { ControlStyle } from '../types';
import { InputType } from '../constants';

type Props = {
  controlInfo: CommonRecord;
  currentStyle?: ControlStyle;
  onStyleChange: (obj: ControlStyle) => void;
};

export const BasicComponent = (props: Props) => {
  const { controlInfo, currentStyle, onStyleChange } = props;

  const {
    controlType,
    title,
    style,
    field,
    options,
    node,
    checked,
    unChecked,
    unit,
    min,
    max,
  } = controlInfo || {};
  const value = currentStyle?.[field as keyof ControlStyle];
  const isChecked = checked === value;

  switch (controlType) {
    case InputType.Select:
      return (
        <Select
          title={title}
          value={value}
          style={style}
          options={options}
          placeholder={title}
          onChange={(value) =>
            onStyleChange({ [field]: value } as ControlStyle)
          }
        />
      );
    case InputType.RadioGroup:
      return (
        <Radio.Group
          size="small"
          value={value}
          options={options}
          optionType="button"
          onChange={(e) =>
            onStyleChange({ [field]: e.target.value } as ControlStyle)
          }
        />
      );
    case InputType.Button:
      return (
        <Button
          title={title}
          size="small"
          className={isChecked ? 'border-[#1890ff] text-[#1890ff]' : ''}
          onClick={() =>
            onStyleChange({
              [field]: isChecked ? unChecked : checked,
            } as ControlStyle)
          }
        >
          {node}
        </Button>
      );
    case InputType.InputNumber:
      return (
        <div>
          <div className="pb-xxs text-text">{title}</div>
          <InputNumber
            value={value}
            min={min}
            max={max}
            step={0.1}
            precision={2}
            onChange={(value) => {
              onStyleChange({ [field]: value } as ControlStyle);
            }}
            addonAfter={unit}
          />
        </div>
      );
    default:
      return null;
  }
};
