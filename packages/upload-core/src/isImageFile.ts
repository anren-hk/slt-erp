import type { UploadFile } from './UploadFile';

/**
 * 是否是图片文件
 */
export const isImageFile = (file: UploadFile) => {
  return file.type.startsWith('image/');
};
