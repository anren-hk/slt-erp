/**
 * 获取文件拓展名
 * @param name 文件名
 * @returns 文件拓展名
 */
export const getFileExtensionFromFileName = (name: string) => {
  const lastDotIndex = name.lastIndexOf('.');
  if (lastDotIndex === -1) {
    return '';
  }

  const type = name.substring(lastDotIndex + 1).toLowerCase();
  return type;
};
