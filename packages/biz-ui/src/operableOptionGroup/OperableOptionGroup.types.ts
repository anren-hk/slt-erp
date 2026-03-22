import type {
  OptionGroupLayoutProps,
  OptionKey,
} from './components/optionGroupLayout/OptionGroupLayout.types';

export type { OptionKey };

export type OptionValueType<T extends 'radio' | 'checkbox'> = {
  type: T;
  value?: T extends 'radio' ? OptionKey : OptionKey[];
  onChange?: (value: T extends 'radio' ? OptionKey : OptionKey[]) => void;
};

export type OperableOptionGroupProps<T extends 'radio' | 'checkbox'> =
  OptionValueType<T> & Omit<OptionGroupLayoutProps, 'type' | 'checkedKeys'>;
