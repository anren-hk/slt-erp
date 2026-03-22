import type { InputRef } from 'antd/es/input';
import type Group from 'antd/es/input/Group';
import type OTP from 'antd/es/input/OTP';
import type { ForwardRefExoticComponent, RefAttributes } from 'react';
import type { InputProps } from './Input';
import type { Password } from './Password';
import type { Search } from './Search';
import type { TextArea } from './TextArea';

export type { InputProps } from './Input';
export type { PasswordProps } from './Password';
export type { SearchProps } from './Search';
export type { TextAreaProps } from './TextArea';

export type CompoundedComponent = ForwardRefExoticComponent<
  InputProps & RefAttributes<InputRef>
> & {
  Group: typeof Group;
  Search: typeof Search;
  TextArea: typeof TextArea;
  Password: typeof Password;
  Otp: typeof OTP;
};

declare const Input: CompoundedComponent;

export type { Input };
