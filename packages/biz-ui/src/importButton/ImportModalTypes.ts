import type { ReactNode } from 'react';
import type { IUploadFile } from '@slt/base-ui';
import type { ImportBusinessType } from './constants';

export type ImportModalImportDesc = {
  text: string | ReactNode;
  style?: React.CSSProperties;
  isImportant?: boolean;
};

export interface ImportModalProps {
  trigger: ReactNode;
  title: ReactNode;
  /** 下载按钮右侧区域的插槽 */
  downloadRightWrapCustomizeElement?: ReactNode;
  /** 顶部插槽 */
  topSlot?: ReactNode;
  /** 自定义元素 */
  customizeElement?: React.ReactNode;
  /** 导入描述 */
  importDesc?: ImportModalImportDesc[];
  /**
   * 业务类型
   * 根据业务类型下载对应业务类型的模板
   */
  businessType?: ImportBusinessType;

  /**
   * 下载模板
   * 返回字符串，表示为模板链接
   * 返回 Promise<void>，表示为异步下载模板
   */
  onDownloadTemplate?: () => string | void | Promise<string | void>;
  onOk: (
    fileInfo: IUploadFile,
    closeModal?: () => void,
  ) => void | Promise<void>;
  onCancel?: () => void;
}
