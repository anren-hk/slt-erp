import type { UploadFile } from '@slt/upload-core';
import type { AnonOcrIdentificationDTO } from '@slt/services';

export type PersonCardValue = {
  /** 正面-国徽面 */
  front?: UploadFile;
  /** 反面-人像面 */
  back?: UploadFile;
};

export type PersonCardUploadProps = {
  disabled?: boolean;
  /** 身份证照片 */
  value?: PersonCardValue;
  /** 上传照片的回调函数 */
  onChange?: (value?: PersonCardValue) => void;
  /** 身份证OCR识别成功的回调 */
  onOcrSuccess?: (data: AnonOcrIdentificationDTO, face: boolean) => void;
};
