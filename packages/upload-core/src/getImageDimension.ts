import { getFileExtension } from './getFileExtension';

/**
 * 获取图片大小
 */
export const getImageDimension = async (param: {
  file: File;
}): Promise<{ width: number; height: number } | undefined> => {
  const { file } = param;

  const fileExtension = getFileExtension(file.name);
  const isTIFImage = file.type === 'image/tiff';
  const isCDRImage = fileExtension === 'cdr';
  const isPSDImage = fileExtension === 'psd';
  return new Promise((resolve, reject) => {
    if (isCDRImage || isTIFImage || isPSDImage) {
      resolve(undefined);
    } else {
      try {
        const reader = new FileReader();
        reader.readAsDataURL(file as unknown as Blob);
        reader.addEventListener('load', (event) => {
          const _loadedImageUrl = event.target?.result;
          if (_loadedImageUrl && typeof _loadedImageUrl === 'string') {
            const image = document.createElement('img');
            image.src = _loadedImageUrl;
            image.addEventListener('load', () => {
              const { width, height } = image;
              resolve({ width, height });
            });
            image.addEventListener('error', (error) => {
              // reject(error);
              reject('图片解析失败');
            });
          }
        });
      } catch (error) {
        resolve(undefined);
      }
    }
  });
};
