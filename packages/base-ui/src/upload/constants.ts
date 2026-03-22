import type { UploadInfoItem } from './attachmentUpload/types';

/**默认最大上传数量 */
export const defaultMaxCount = 1;
/**默认单个文件最大文件大小 */
export const defaultMaxSingleSize = 10;

/** 自动修正图片的最大文件大小 */
export const MAX_AUTO_CORRECT_IMAGE_SIZE = 20;

/**字节 */
export const BYTES_IN_MB = 1024 * 1024;

export const uploadSuccessPercent = 100;

/** 上传类型 */
export enum UploadTypeEnum {
  Video = 'video',
  Image = 'image',
}

/**文件上传类型 */
export const fileUploadTypeArr = [
  {
    label: '压缩包',
    value: 'package',
    types: ['.zip', '.rar', '.tar', '.gz', '.7z'],
    accept: {
      'application/zip': ['.zip'],
      'application/x-rar-compressed': ['.rar'],
      'application/x-tar': ['.tar'],
      'application/gzip': ['.gz'],
      'application/x-7z-compressed': ['.7z'],
    },
  },
  {
    label: '音频',
    value: 'audio',
    types: ['.mp3', '.wav', '.wma', '.aac', '.flac'],
    accept: {
      'audio/mpeg': ['.mp3'],
      'audio/wav': ['.wav'],
      'audio/x-ms-wma': ['.wma'],
      'audio/aac': ['.aac'],
      'audio/flac': ['.flac'],
    },
  },
  {
    label: '文档',
    value: 'word',
    types: ['.doc', '.docx'],
    accept: {
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        ['.docx'],
    },
  },
  {
    label: 'PPT',
    value: 'ppt',
    types: ['.ppt', '.pptx'],
    accept: {
      'application/vnd.openxmlformats-officedocument.presentationml.presentation':
        ['.pptx'],
      'application/vnd.ms-powerpoint': ['.ppt'],
    },
  },
  {
    label: 'PDF',
    value: 'pdf',
    types: ['.pdf'],
    accept: {
      'application/pdf': ['.pdf'],
    },
  },
  {
    label: 'Excel',
    value: 'excel',
    types: ['.xls', '.xlsx'],
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [
        '.xlsx',
      ],
      'application/vnd.ms-excel': ['.xls'],
    },
  },
  {
    label: 'CSV',
    value: 'csv',
    types: ['.csv'],
    accept: {
      'text/csv': ['.csv'],
    },
  },
];

/** 所有文件上传类型 */
export const allFileUploadTypeArr: UploadInfoItem[] = [
  {
    label: '图片',
    value: 'image',
    types: ['.png', '.jpg', '.jpeg'],
    accept: {
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
    },
  },
  {
    label: '压缩包',
    value: 'package',
    types: ['.zip', '.rar', '.tar', '.gz', '.7z'],
    accept: {
      'application/zip': ['.zip'],
      'application/x-rar-compressed': ['.rar'],
      'application/x-tar': ['.tar'],
      'application/gzip': ['.gz'],
      'application/x-7z-compressed': ['.7z'],
    },
  },
  {
    label: '音频',
    value: 'audio',
    types: ['.mp3', '.wav', '.wma', '.aac', '.flac'],
    accept: {
      'audio/mpeg': ['.mp3'],
      'audio/wav': ['.wav'],
      'audio/x-ms-wma': ['.wma'],
      'audio/aac': ['.aac'],
      'audio/flac': ['.flac'],
    },
  },
  {
    label: '文档',
    value: 'word',
    types: ['.doc', '.docx'],
    accept: {
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        ['.docx'],
    },
  },
  {
    label: 'PPT',
    value: 'ppt',
    types: ['.ppt', '.pptx'],
    accept: {
      'application/vnd.openxmlformats-officedocument.presentationml.presentation':
        ['.pptx'],
      'application/vnd.ms-powerpoint': ['.ppt'],
    },
  },
  {
    label: 'PDF',
    value: 'pdf',
    types: ['.pdf'],
    accept: {
      'application/pdf': ['.pdf'],
    },
  },
  {
    label: 'Excel',
    value: 'excel',
    types: ['.xls', '.xlsx'],
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [
        '.xlsx',
      ],
      'application/vnd.ms-excel': ['.xls'],
    },
  },
];

/** word文件accept名称数组 */
export const wordAcceptNameArr = [
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
/** excel文件accept名称数组 */
export const excelAcceptNameArr = [
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];
/** pdf文件accept名称数组 */
export const pdfAcceptNameArr = ['application/pdf'];

/**默认支持图片后缀 */
export const defaultAcceptImageSuffix = ['.jpg', '.jpeg', '.png'];

/**默认支持视频后缀 */
export const defaultVideoSuffix = ['.ogv', '.mp4', '.mkv'];

/**常见图片格式 */
export const basicImageType = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/gif': ['.gif'],
  'image/bmp': ['.bmp'],
  'image/webp': ['.webp'],
};

/**
 * 图片上传组件校验失败占位符
 * formItem 中使用，不会撑开 formItem。错误信息在内部处理，这里不需要撑开了
 */
export const FROM_ITEM_ERROR_PLACEHOLDER = ' ';
