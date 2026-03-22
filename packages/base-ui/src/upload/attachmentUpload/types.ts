import type { UploadFile } from '@slt/upload-core';
import type { AllFileUploadValueType } from '@slt/utils';

export type BaseAttachmentUploadProps = {
  /** 上传文件类型 @default ['image', 'pdf'] */
  fileType?: AllFileUploadValueType[];
  /** 单个文件大小限制 @default 10MB, 注意：单位为MB */
  maxSingleSize?: number;
  /** 最大上传数量 @default 1 */
  maxCount?: number;
  /** 批量上传 @default false*/
  multiple?: boolean;
  /**
   * 是否需要上传描述
   * @default true
   */
  needDescription?: boolean;
  /** 上传描述 */
  description?: string | React.ReactElement;
  /** 是否需要显示已上传的数量 */
  showCount?: boolean;
  /**
   * 上传样式，默认按钮
   * 注意：drop模式下，文件点击不再是直接下载，而是走预览
   */
  uploadStyle?: 'button' | 'drop';
};

export type AttachmentUploadProps = {
  /**
   * 是否只可查看
   * @default false
   */
  isView?: boolean;
  onChange?: (fileList: UploadFile[]) => void;
  value?: UploadFile[];
  /***是否保留文件原名
   * @description 仅支持非图文件
   */
  isRetainOriginalFileName?: boolean;
  handleAfterUpload?: (fileList: UploadFile[]) => void;
} & BaseAttachmentUploadProps;

export type UploadInfoItem = {
  label: string;
  value: string;
  types: string[];
  accept: Record<string, string[]>;
};

export type FileUploadItemProps = {
  file: UploadFile;
  onRemove?: (file: UploadFile) => void;
  /** 是否只可查看 */
  isView?: boolean;
};

export type DropFileUploadItemProps = {
  file: UploadFile;
  onRemove?: (file: UploadFile) => void;
  /** 是否只可查看 */
  isView?: boolean;
  uploadStyle: 'button' | 'drop';
};

export type AttachmentInfoViewProps = {
  uploadFileItemList: FileUploadItemProps[];
  uploadStyle: 'button' | 'drop';
  uploadComponent?: React.ReactElement;
};
