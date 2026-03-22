import type { ActionCode } from '../../data';

export type CoverPageModalProps = {
  /** 操作code */
  listCode?: ActionCode;
  /**  */
  setListCode?: (code?: ActionCode) => void;
  /** 点击返回，关闭蒙层页 */
  onBack?: () => void;
};
