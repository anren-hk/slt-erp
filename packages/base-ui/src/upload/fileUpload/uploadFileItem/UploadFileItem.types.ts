import type { UploadStatus } from '@slt/upload-core';

/** 上传后的文件 */
export interface IUploadFile extends File {
  uid: string;
  status: UploadStatus;
  url?: string;
  /** 文件名称 */
  path?: string;
  /** 上传进度 */
  percent?: number;
  /**文件后缀名 */
  fileSuffix?: string;
}

export type UploadFileItemProps = {
  file: IUploadFile;
  onRemove: (file: IUploadFile) => void;
};
