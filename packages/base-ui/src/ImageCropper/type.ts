import type { CropperPanelType, PictureFormat } from './data';

export interface IMultipartUploadDTO {
  res: { status: number };
  name: string;
}

export type ImageCropperProps = {
  /**默认展示面板 */
  defaultActiveKey?: CropperPanelType;
  /**展示推荐尺寸,仅铺货模块展示 */
  showRecommendSize?: boolean;
  /**支持图片格式 */
  pictureFormat?: string[];
  /**默认最大文件大小-MB */
  maxSize?: number;
  /**默认图片最小宽高 */
  minWidthHeight?: { width?: number; height?: number };
  /**默认裁剪比例
   *@default "1:1"
   */
  whRatio?: string;
  cropCallback: (result: CropOriginParams) => void;
};

export type ImageCompressProps = Pick<
  ImageCropperProps,
  'pictureFormat' | 'maxSize' | 'minWidthHeight'
> & {
  url?: string;
  compressCallback: (file: File) => void;
};

export type ItemDTO = {
  key?: string | number;
  value?: string | number;
  label?: string | React.ReactNode;
  type?: string;
  title?: string;
  extra?: ExtraDTO;
  tips?: string;
};

export type ExtraDTO = {
  width?: number;
  height?: number;
};

export type CropOriginParams = {
  uid?: string;
  /**图片url */
  url?: string;
  /**默认展示面板 */
  defaultActiveKey?: CropperPanelType;
};

export type LastCropInfo = {
  rotate?: number;
  scaleX?: number;
  scaleY?: number;
};

export type CompressImgParams = {
  /**图片url */
  url: string;
  /**输出格式 */
  outputType: string;
  /**原图格式 */
  originType: string;
  /**原图大小 */
  originSize: number;
  /**原图宽度 */
  originWidth: number;
  /**原图高度 */
  originHeight: number;
  /**图片大小 */
  currentSize: number;
  /**图片宽度 */
  width: number;
  /**图片高度 */
  height: number;
  /**图片质量 */
  quality?: number;
};

export type ImageCompressValues = {
  /**图片类型 */
  fileType?: PictureFormat;
  /**文件大小 */
  maxSizeMB?: number;
  /**图片质量 */
  initialQuality?: number;
  /**最大宽高 */
  maxWidthOrHeight?: number;
  /**锁定宽高 */
  alwaysKeepResolution?: boolean;
};

export type CropperContainerInfo = {
  width: number;
  height: number;
};

/**裁剪比例 */
export type AspectRatioInfo = {
  key?: string | number;
  value?: string | number;
};
