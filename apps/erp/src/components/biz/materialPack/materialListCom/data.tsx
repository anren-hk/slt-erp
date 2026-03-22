export enum ResourceEnum {
  '文件夹' = 0,
  '图片' = 1,
  '视频' = 2,
  'office文件' = 3,
  '压缩包文件' = 4,
}

export const truncateText = (text: string, maxLength: number) => {
  return text?.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
};
