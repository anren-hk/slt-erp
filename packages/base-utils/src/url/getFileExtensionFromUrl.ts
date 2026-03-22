export const getFileExtensionFromUrl = (url: string): string | undefined => {
  const urlObj = new URL(url);
  // 使用 "/" 分割URL，取得最后一个部分（文件名部分）
  const parts = urlObj.pathname.split('/');
  const originFileName = parts[parts.length - 1];

  // 使用 "." 分割文件名，取得文件扩展名
  const originFileNameSplit = originFileName?.split('.');
  const fileExtension =
    originFileNameSplit?.[(originFileNameSplit ?? []).length - 1];
  return fileExtension;
};
