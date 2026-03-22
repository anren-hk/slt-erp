import type { UploadFile } from './UploadFile';
import { v4 as uuidv4 } from 'uuid';
import { UploadStatus } from './UploadStatus';
import { getFileExtension } from './getFileExtension';

/**
 * 将原始文件列表转换为 YTUpload SDK 内部所需的数据结构
 * @param files 原始文件列表
 */
export const transformFilesToYTUploadFiles = (files: File[]) => {
  const uploadFiles: UploadFile[] = files.map((file) =>
    transformSingleFileToYTUploadFile(file),
  );
  return uploadFiles;
};

/**
 * 将原始文件转换为 YTUpload SDK 内部所需的数据结构
 * @param file 原始文件
 */
export const transformSingleFileToYTUploadFile = (file: File) => {
  const uploadFile: UploadFile = {
    uid: uuidv4(),
    name: file.name,
    originFileObj: file,
    size: file.size,
    type: file.type,
    status: UploadStatus.Pending,
  };
  return uploadFile;
};

export type UploadedFile = {
  /** 文件名 */
  name: string;
  /** 文件 URL */
  url: string;
  /** 文件唯一标识 */
  uid: string;
  /** 文件大小 */
  size?: number;
  /** 文件类型，即文件后缀 */
  type?: string;
};

/**
 * 将已上传的文件列表转换为 YTUpload SDK 内部所需的数据结构
 * @param files 已上传的文件列表
 * @returns
 */
export const transformUploadedFilesToYTUploadFiles = (
  files: UploadedFile[],
) => {
  const uploadFiles: UploadFile[] = files.map((file) =>
    transformSingleUploadedFileToYTUploadFile(file),
  );
  return uploadFiles;
};

/**
 * 将已上传的文件转换为 YTUpload SDK 内部所需的数据结构
 * @param param 已上传的文件
 * @returns
 */
export const transformSingleUploadedFileToYTUploadFile = (
  param: UploadedFile,
) => {
  const { name, url, uid, size, type } = param;
  const uploadFile: UploadFile = {
    uid,
    name: name,
    url,
    status: UploadStatus.Done,
    size: size ?? 0,
    type: type ?? getFileExtension(name),
  };
  return uploadFile;
};
