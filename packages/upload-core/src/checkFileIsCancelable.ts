import type { UploadFile } from './UploadFile';
import { UploadStatus } from './UploadStatus';

/**
 * 检查文件是否可以取消
 * @param file 文件
 */
export const checkFileIsCancelable = (file: UploadFile) => {
  return (
    file.status === UploadStatus.Pending ||
    file.status === UploadStatus.Uploading ||
    file.status === UploadStatus.Paused
  );
};
