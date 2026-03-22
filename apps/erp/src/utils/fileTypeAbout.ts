import type { CommonRecord } from '@slt/base-utils';
import type { UploadFile } from '@slt/upload-core';

/** 文件类型对应number */
const fileTypeMap: CommonRecord = {
  'image/png': 1,
  // '.jpg', '.jpeg'格式都是image/jpeg
  'image/jpeg': 2,
  'application/msword': 4,
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 5,
  'application/vnd.ms-excel': 6,
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 7,
  'application/pdf': 8,
};

/** 获取文件类型对应的number */
export const getFileTypeNumber = (file: UploadFile) => {
  const { type } = file;
  if (!type) {
    return;
  }

  const typeNumber = fileTypeMap[type] as number;
  if (!typeNumber) {
    return;
  }
  return typeNumber;
};

/** 根据number获取对应的文件类型 */
export const getFileTypeByNumber = (typeNumber?: number) => {
  if (!typeNumber) {
    return;
  }

  const type = Object.keys(fileTypeMap).find(
    (key) => fileTypeMap[key] === typeNumber,
  );
  return type;
};
