import Group from 'antd/es/input/Group';
import OTP from 'antd/es/input/OTP';
import { Input as TrimmedInput } from './Input';
import { Password } from './Password';
import { Search } from './Search';
import { TextArea } from './TextArea';
import type {
  CompoundedComponent,
  InputProps,
  PasswordProps,
  SearchProps,
  TextAreaProps,
} from './type';

export type { InputProps, PasswordProps, SearchProps, TextAreaProps };

export const Input: CompoundedComponent = TrimmedInput as CompoundedComponent;

Input.Group = Group;
Input.TextArea = TextArea;
Input.Search = Search;
Input.Password = Password;
Input.Otp = OTP;
