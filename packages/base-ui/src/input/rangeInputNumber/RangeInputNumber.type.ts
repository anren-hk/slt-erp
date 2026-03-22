import type { InputNumberProps, SpaceProps } from 'antd';
import type { CSSProperties } from 'react';

type RangeValue = Record<string, number | null | undefined>;

export type RangeInputNumberProps = {
  value?: RangeValue;
  onChange?: (value: RangeValue) => void;
  max?: number;
  min?: number;
  startInputProps?: InputNumberProps;
  endInputProps?: InputNumberProps;
  spaceProps?: SpaceProps;
  fieldNames?: {
    start?: string;
    end?: string;
  };
  inputStyle?: CSSProperties;
  /** 按下 Enter 键 */
  onPressEnter?: () => void;
  disabled?: boolean;
  precision?: number;
};
