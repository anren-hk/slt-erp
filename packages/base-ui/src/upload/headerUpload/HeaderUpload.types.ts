import type { UploadFile, UploadSuccessResponse } from '@slt/upload-core';
import type { MediaUploadProps } from '../mediaUpload/MediaUpload.types';

export type HeaderUploadProps = Pick<
  MediaUploadProps,
  'maxSingleSize' | 'value' | 'onChange'
> & {
  /** 账号名称
   * @description 无头像时截取名称最后两个字展示
   */
  accountName?: string;
  /** 头像大小
   * @default 64
   */
  headerSize?: number;
  /** 上传成功的回调 */
  onSuccess?: (param: {
    file: UploadFile;
    success: UploadSuccessResponse;
  }) => void;
};
