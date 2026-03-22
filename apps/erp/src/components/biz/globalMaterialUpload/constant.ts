export enum ResourceTypeEnum {
  '文件夹' = 0,
  'jpg' = 1,
  'jpeg' = 1,
  'png' = 1,
  'bmp' = 1,
  'gif' = 1,
  'webp' = 1,
  'mp4' = 2,
  'flv' = 2,
  'avi' = 2,
  'mkv' = 2,
  'mov' = 2,
  'wmv' = 2,
  'ogv' = 2,
  'pdf' = 3,
  'doc' = 3,
  'docx' = 3,
  'xls' = 3,
  'xlsx' = 3,
  'ppt' = 3,
  'pptx' = 3,
  'zip' = 4,
  '7z' = 4,
  'rar' = 4,
}

export const sizeLimits = {
  '.mp4': 100 * 1024 * 1024,
  '.flv': 100 * 1024 * 1024,
  '.avi': 100 * 1024 * 1024,
  '.mkv': 100 * 1024 * 1024,
  '.mov': 100 * 1024 * 1024,
  '.wmv': 100 * 1024 * 1024,
  '.ogv': 100 * 1024 * 1024,
  '.jpg': 10 * 1024 * 1024,
  '.jpeg': 10 * 1024 * 1024,
  '.png': 10 * 1024 * 1024,
  '.bmp': 10 * 1024 * 1024,
  '.gif': 10 * 1024 * 1024,
  '.webp': 10 * 1024 * 1024,
  '.pdf': 100 * 1024 * 1024,
  '.doc': 100 * 1024 * 1024,
  '.docx': 100 * 1024 * 1024,
  '.xls': 100 * 1024 * 1024,
  '.xlsx': 100 * 1024 * 1024,
  '.ppt': 100 * 1024 * 1024,
  '.pptx': 100 * 1024 * 1024,
  '.zip': 100 * 1024 * 1024,
  '.7z': 100 * 1024 * 1024,
  '.rar': 100 * 1024 * 1024,
};

export const acceptImageSuffix = [
  '.jpg',
  '.jpeg',
  '.png',
  '.bmp',
  '.gif',
  '.webp',
];
export const acceptVideoSuffix = [
  '.mp4',
  '.flv',
  '.avi',
  '.mkv',
  '.mov',
  '.wmv',
  '.ogv',
];
export const acceptFileSuffix = [
  '.pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.ppt',
  '.pptx',
];
export const acceptCompressSuffix = ['.zip', '.7z', '.rar'];

export const supportedTooltipText = [
  '支持上传的文件说明：',
  `视频：${acceptVideoSuffix.map((s) => s.replace('.', '')).join(',')}   限制: 100MB`,
  `图片：${acceptImageSuffix.map((s) => s.replace('.', '')).join(',')}   限制: 10MB`,
  `文档：${acceptFileSuffix.map((s) => s.replace('.', '')).join(',')}   限制: 100MB`,
  `压缩包：${acceptCompressSuffix.map((s) => s.replace('.', '')).join(',')}   限制: 100MB`,
];

export const MAX_NAME_LENGTH = 200;

export const truncateFileName = (name: string, maxLength: number) => {
  if (name.length <= maxLength) {
    return name;
  }

  const extension = name.split('.').pop() ?? '';
  const nameWithoutExt = name.replace(/\.[^.]+$/, '');
  return `${nameWithoutExt.slice(0, maxLength - extension.length - 1)}.${extension}`;
};

export const iconType = {
  xls: 'icon-ColorExcel',
  xlsx: 'icon-ColorExcel',
  doc: 'icon-ColorWord',
  docx: 'icon-ColorWord',
  pdf: 'icon-ColorPdf',
  pptx: 'icon-ColorPpt',
  ppt: 'icon-ColorPpt',
  zip: 'icon-ColorZip',
  '7z': 'icon-ColorZip',
  rar: 'icon-ColorZip',
  mp4: 'icon-ColorVideo',
  flv: 'icon-ColorVideo',
  avi: 'icon-ColorVideo',
  mkv: 'icon-ColorVideo',
  mov: 'icon-ColorVideo',
  wmv: 'icon-ColorVideo',
  ogv: 'icon-ColorVideo',
};
