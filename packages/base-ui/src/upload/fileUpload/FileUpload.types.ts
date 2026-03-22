import type { UploadFile, YTUploadRef } from '@slt/upload-core';
import type { RefObject } from 'react';
import type { UploadFileItemProps } from './uploadFileItem/UploadFileItem.types';

const UploadTypes = [
  'package',
  'audio',
  'word',
  'ppt',
  'pdf',
  'excel',
  'csv',
] as const;

export type UploadType = (typeof UploadTypes)[number];

export type BaseFileUploadProps = {
  /** 上传文件类型 @default ['excel'] */
  fileType?: UploadType | UploadType[];
  /** 上传文件大小限制 @default 10万 */
  maxDataLength?: string | number;
  /** 单个文件大小限制 @default 10MB, 注意：单位为MB */
  maxSingleSize?: number;
  /** 最大上传数量 @default 1 */
  maxCount?: number;
  /** 批量上传 @default false*/
  multiple?: boolean;
};

export type FileUploadProps = {
  onChange?: (fileList: UploadFile[]) => void;
  value?: UploadFile[];
  tipsSlot?: React.ReactNode;
} & BaseFileUploadProps;

export type UploadInfoItem = {
  label: string;
  value: string;
  types: string[];
  accept: Record<string, string[]>;
};
