import type { ButtonProps, IUploadFile } from '@slt/base-ui';
import type { ReactNode } from 'react';
import type { ImportBusinessType } from './constants';
import type { UploadType } from 'packages/base-ui/src/upload/fileUpload/FileUpload.types';

export type ImportButtonItemKey = 'addImport' | 'editImport' | 'queryImport';

export type ImportButtonProps = Omit<ButtonProps, 'authId'> & {
  /** 上传文件类型 @default ['excel'] */
  fileType?: UploadType[];
  /** 下载按钮区域的插槽 */
  downloadWrapSlot?: ReactNode;
  uploadTipsSlot?: ReactNode;
  /**
   * 业务类型
   * 可控制导入结果查询跳转落地页默认查询类型
   * 可控制下载的带入模板
   */
  businessType: ImportBusinessType;
  title: string;
  editImportTitle?: string;
  /** 导入新增描述 */
  importDesc?: {
    text: string | ReactNode;
    style?: React.CSSProperties;
    isImportant?: boolean;
  }[];
  /** 导入修改描述 */
  editImportDesc?: {
    text: string | ReactNode;
    style?: React.CSSProperties;
    isImportant?: boolean;
  }[];
  /** 自定义元素 */
  customizeElement?: React.ReactNode;
  /**
   * 需要显示的菜单项
   * dropdown.menu.items
   * @default ['addImport','queryImport']
   */
  showItems?: Array<ImportButtonItemKey>;
  /**
   * dropdown.menu.items 的 authIds
   * 存在多个权限，则需要传入多个权限
   * - addImport: 导入新增
   * - editImport: 导入修改
   * - queryImport: 导入结果查询
   */
  authIds?: Partial<Record<ImportButtonItemKey, string>>;
  importBtnText?: {
    add?: string;
    edit?: string;
    query?: string;
  };
  /**
   * 自定义导入 Element，而不是使用 Dropdown 组件
   */
  customImportElement?: (openModal: () => void) => ReactNode;
  gotoImportResult?: () => void;
  /** 顶部插槽 */
  topSlot?: ReactNode;
  /** 获取模板链接 */
  getTemplateUrl?: () => string | Promise<string>;
  /**
   * 导入修改下载模板
   * 导入修改为异步模式
   */
  onDownloadEditTemplate?: () => Promise<void>;
  /**
   * 导入新增下载模板
   *
   */
  addImportDownloadCustomApi?: () => Promise<void>;
  onOk?: (
    fileInfo: IUploadFile | undefined,
    closeModal?: () => void,
    isImportEdit?: boolean,
  ) => void;
};

export type ErrorInfo = {
  excelRow: number;
  errorMessage: string;
  productCode: string;
  productName: string;
};

export type ImportButtonRef = {
  cancelModal: () => void;
};
