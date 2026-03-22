import type { UploadFile } from '@slt/upload-core';
import type { CropperPanelType } from '../../ImageCropper/data';

/** 特定比例下的尺寸限制 */
export type RatioSpecificSizeLimit = {
  maxImageSize?: { width?: number; height?: number };
  minImageSize?: { width?: number; height?: number };
};

/** 图片上传限制条件 */
export type ImageUploadLimitRules = {
  /** 图片宽高比例
   * @default ['1:1','3:4']
   */
  whRatio?: string[];
  /**
   * 为特定宽高比例设置的尺寸限制
   * key 必须是 whRatio 中存在的比例字符串
   * value 定义了该比例下的最大/最小宽高限制
   * 如果 whRatio 中的某个比例在此处没有对应的 key，则该比例没有特定的尺寸限制，将应用通用的 maxImageSize/minImageSize
   * @example { '1:1': { minImageSize: { width: 500, height: 500 } } }
   */
  ratioSpecificLimits?: Record<string, RatioSpecificSizeLimit>;
  /** 图片最大宽高 */
  maxImageSize?: { width?: number; height?: number };
  /** 图片最小宽高 */
  minImageSize?: { width?: number; height?: number };
};

/** 文件上传限制条件 */
export type FileUploadLimitRules = ImageUploadLimitRules & {
  /** 上传文件限制类型(文件后缀)
   * @example ['.jpg']
   */
  acceptSuffix?: string[];
  /** 上传数量限制*/
  maxCount?: number;
  /** 文件最大size-单位MB */
  maxSize?: number;
  /** 文件最小size-单位MB  */
  minSize?: number;
};

/**图片类型、大小、尺寸不符提示信息 */
export type ImageCheckedInfo = {
  checkedInfo?: {
    result: boolean;
    errorList: string[];
    /** 裁剪根据图片异常类型，图片裁剪工具中展开对应的类型*/
    defaultActiveKey: CropperPanelType;
  };
  /** 是否已修正，目前用于平台铺货资料中使用 */
  isCorrected?: boolean;
};

export type NewUploadFile = UploadFile & ImageCheckedInfo;

export type ImageInfoDTO = {
  Format: { value: string };
  FileSize: { value: string };
  ImageWidth: { value: string };
  ImageHeight: { value: string };
};

export type BasicImageInfoDTO = {
  type?: string;
  size?: number;
  width?: number;
  height?: number;
};
