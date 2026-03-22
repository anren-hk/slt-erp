/**
 * @Desc: 下载文件
 * @Param: url: 文件地址
 * @Param: fileName: 文件名
 */
export const downloadFile = (url: string, fileName: string) => {
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * @Desc: 使用blob形式下载文件
 * @Param: url: 文件地址
 * @Param: fileName: 文件名
 */
export const downloadFileByBlob = async (url: string, fileName: string) => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(link.href);
  } catch (error) {
    return error;
  }
};
