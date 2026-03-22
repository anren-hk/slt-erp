import type { CommonRecord } from '@slt/base-utils';
import { UploadStatus, type UploadFile } from '@slt/upload-core';
/** 文件后缀对应的文件类型 */
export const FILE_SUFFIX_TYPE_MAP: CommonRecord = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pdf: 'application/pdf',
};

const extractOriginalFileName = (fileName: string): string => {
  const suffix = '-retainOriginalFileName-';
  const index = fileName.lastIndexOf(suffix);

  if (index === -1) {
    return fileName;
  }

  return fileName.substring(0, index);
};

//将字符串转换为文件对象用于预览
export const transformStringToFileObj = (
  urlStr?: string,
  splitSymbol = ',',
): UploadFile[] => {
  if (!urlStr) {
    return [];
  }

  const attachmentUrlList = urlStr.split(splitSymbol);
  const attachmentLists: Partial<UploadFile>[] = attachmentUrlList.map(
    (url, index) => {
      const fileNameWithExtension = url.split('/').pop() || '';
      const parts = fileNameWithExtension.split('.');
      let fileName = parts.slice(0, -1).join('.');
      fileName = extractOriginalFileName(fileName);

      const fileExtension = parts.pop();
      return {
        uid: index + '',
        name: fileName,
        url,
        type: fileExtension
          ? (FILE_SUFFIX_TYPE_MAP[fileExtension] as string)
          : fileExtension,
        status: UploadStatus.Done,
      };
    },
  );

  return attachmentLists as UploadFile[];
};
