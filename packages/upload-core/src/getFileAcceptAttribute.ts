/**
 * 获取图片文件的 accept 属性
 * @param accept 可选参数，覆盖默认的 'image/*'
 * @returns 图片文件 accept 属性字符串
 */
export const getImageFileAcceptAttribute = (accept?: string) => {
  const imageAccept = accept || 'image/*';
  return imageAccept;
};

/**
 * 获取音频文件的 accept 属性
 * @param accept 可选参数，覆盖默认的 'audio/*'
 * @returns 音频文件 accept 属性字符串
 */
export const getAudioFileAcceptAttribute = (accept?: string) => {
  const audioAccept = accept || 'audio/*';
  return audioAccept;
};

/**
 * 获取视频文件的 accept 属性
 * @param accept 可选参数，覆盖默认的 'video/*'
 * @returns 视频文件 accept 属性字符串
 */
export const getVideoFileAcceptAttribute = (accept?: string) => {
  const videoAccept = accept || 'video/*';
  return videoAccept;
};

/**
 * 获取 Office 文件的 accept 属性
 * @param accept 可选参数，覆盖默认的 'application/msword, application/vnd.ms-excel, application/vnd.ms-powerpoint, .doc, .docx, .xls, .xlsx, .ppt, .pptx'
 * @returns Office 文件 accept 属性字符串
 * @see https://stackoverflow.com/questions/4212861/what-is-a-correct-mime-type-for-docx-pptx-etc
 * @see https://stackoverflow.com/questions/2871655/proper-mime-type-for-docx-xlsx-pptx-etc
 */
export const getOfficeFileAcceptAttribute = (accept?: string) => {
  const officeAccept =
    accept ||
    'application/msword, application/vnd.ms-excel, application/vnd.ms-powerpoint, .doc, .docx, .xls, .xlsx, .ppt, .pptx';
  return officeAccept;
};

/**
 * 获取所有文件的 accept 属性
 * @param accept 可选参数，覆盖默认的 '*'
 * @returns 所有文件的 accept 属性字符串
 */
export const getFileAcceptAttribute = (accept?: string) => {
  const fileAccept = accept || '*';
  return fileAccept;
};
