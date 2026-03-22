import type { UploadFile } from '@slt/upload-core';
import type { UploadTypeEnum } from '../constants';
import type { Accept } from 'react-dropzone';
import type { RatioSpecificSizeLimit } from '../checkImage/type';
export type BaseMediaUploadProps = {
  /**
   * 上传的文件格式
   * @default [UploadTypeEnum.image]
   */
  uploadType?: UploadTypeEnum[];
  /**
   * 自定义上传的文件格式
   * @example
   * {
      'image/gif': ['.gif'],
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'video/ogg': ['.ogv', '.mp4', '.mkv'],
    };
   */
  customUploadType?: Accept;
  /**
   * 支持上传数量
   * @default 1
   */
  maxCount?: number;
  /**
   * 文件上传大小限制,单位：M
   * @default 10
   */
  maxSingleSize?: number;
  /**
   * 是否多选
   * @default true
   */
  multiple?: boolean;
  /**
   * 是否展示粘贴区域
   * @default true
   */
  showPasteArea?: boolean;
  /** 是否可拖拽排序
   * @default true
   */
  draggable?: boolean;
  /** 是否使用裁剪工具
   * @default false
   */
  canCrop?: boolean;
  /** 可上传视频数量限制 */
  maxUploadVideoCount?: number;
  /** 可上传视频大小限制 */
  maxUploadVideoSize?: number;
  /** 仅预览
   * @default false
   */
  readonly?: boolean;
  /**额外标签信息 */
  extraTagInfo?: ExtraTagInfo;
  /**上传入口文案 */
  uploadPlaceholder?: string;
  /**是否上传成功后校验。（允许上传不符合要求的图片，但是上传成功后会进行校验提示）
   * @default false
   */
  checkAfterUpload?: boolean;
  /**检验规则
   * 图片类型、宽高比例、最大宽高、最小宽高、size最大限制、size最小限制
   */
  checkRules?: ImageUploadLimitRules;
  /**
   * 顶部区域自定义渲染
   */
  topAreaRender?: JSX.Element;
  /** 额外选择元素 */
  extraElementRender?: (data: {
    disabled?: boolean;
    accept?: string[];
    onAddFilesByUrl?: (urlList: string[]) => void;
  }) => JSX.Element;
};

export type MediaUploadProps = {
  onChange?: (fileList: UploadFile[]) => void;
  value?: UploadFile[];
} & BaseMediaUploadProps;

export type ExtraTagInfo = {
  /**标签文案
   * 图片左上角展示的标签文案
   */
  title?: string;
  /**标签后是否展示序号
   * @default true
   */
  showNumber?: boolean;
  /**
   * 标签展示的最大数量
   * 默认为0，即不限制数量
   */
  maxCount?: number;
};

/**检验规则
 * 图片类型、宽高比例、最大宽高、最小宽高、size最大限制、size最小限制
 */
export type ImageUploadLimitRules = {
  /**文件类型
   * @default ['.jpg','.jpeg','.png']
   */
  acceptSuffix?: string[];
  /** 图片宽高比例
   * @default ['1:1','3:4']
   */
  whRatio?: string[];
  /** 特定宽高比例下的尺寸限制 */
  ratioSpecificLimits?: Record<string, RatioSpecificSizeLimit>;
  /** 图片最大宽高 */
  maxImageSize?: { width: number; height: number };
  /** 图片最小宽高 */
  minImageSize?: { width: number; height: number };
  /** 文件最大size-单位MB  */
  maxSize?: number;
  /** 文件最小size-单位MB  */
  minSize?: number;
};
