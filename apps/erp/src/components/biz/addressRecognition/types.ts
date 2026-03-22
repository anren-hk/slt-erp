import type { TextAreaProps } from '@slt/base-ui';

export type AddressRecognitionProps = {
  /****识别回调函数****/
  updateCallback: (value: AddressRecognitionData) => void;
  /****placeholder****/
  placeholder?: string;
  /**  */
  textAreaProps?: TextAreaProps;
};

export type AddressRecognitionData = {
  /** 姓名 */
  name: string;
  /** 电话 */
  phone: string;
  /** 电话 */
  tel: string;
  /** 完整地址 */
  address: Array<AddressRecognitionItem>;
  /** 详细地址 */
  detailAddress: string;
  /** 最后一级地址 */
  lastNode: AddressRecognitionItem | null;
};

export type AddressRecognitionItem = {
  label: string | undefined;
  value: string | undefined | number;
};
