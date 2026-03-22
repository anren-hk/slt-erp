import { BYTES_IN_MB, correctNumPrecision } from '@slt/base-utils';

export const onMbToByte = (value: number) => {
  return correctNumPrecision(value * BYTES_IN_MB);
};

/**获取当前url后缀 */
export const getImageSuffix = (url?: string) => {
  const result = getSourceSuffix(url);
  return `image/${result === 'jpg' ? 'jpeg' : result}`;
};

/** 获取资源类型后缀 */
export const getSourceSuffix = (name = '') => {
  const [suffix] = name.split('.').reverse();
  return suffix?.toLocaleLowerCase() || '';
};

export const getImageInfoByFile = (
  file: File,
): Promise<{ width: number; height: number }> => {
  return new Promise((resolve) => {
    const img = new Image();

    img.onload = () => {
      resolve({
        width: img.width,
        height: img.height,
      });
    };

    img.src = URL.createObjectURL(file);
  });
};
