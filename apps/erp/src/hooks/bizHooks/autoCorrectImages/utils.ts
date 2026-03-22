import type { NewUploadFile } from '@slt/base-ui';
import type { ExtraAutoCorrectImagesType } from '@slt/services';
import {
  echoUploadImg,
  type GoodsStoreImageType,
  type PlatformTypeEnum,
} from '@slt/utils';
import type { ImageInfo } from './useAutoCorrectImages';

const getNeedCorrectImages = (list: NewUploadFile[]): string[] => {
  const result = new Set<string>();

  list.forEach((item) => {
    if (item.url && item.checkedInfo?.result === false) {
      result.add(item.url);
    }
  });

  return Array.from(result);
};

export const generateAutoCorrectImageInfo = (
  platformType: PlatformTypeEnum | ExtraAutoCorrectImagesType,
  data: Array<{ imageType: GoodsStoreImageType; list?: NewUploadFile[] }>,
): ImageInfo[] => {
  const result: ImageInfo[] = [];

  data.forEach(({ imageType, list }) => {
    const formatList = getNeedCorrectImages(list ?? []);

    formatList.forEach((url) => {
      result.push({
        platformType,
        imageType,
        url,
      });
    });
  });

  return result;
};

export const replaceCommonCorrectImages = (
  originImages: NewUploadFile[] | undefined,
  correctImages: Array<{ originUrl: string; newUrlList: string[] }>,
  maxCount?: number,
): NewUploadFile[] => {
  const images: NewUploadFile[] = [];
  const originImageCount = originImages?.length ?? 0;

  // 切割图片多出来的图片
  let addImageCount = 0;

  (originImages ?? []).forEach((item) => {
    const target = correctImages.find(
      (value) => item && item.url && value.originUrl === item.url,
    );

    const { newUrlList } = target ?? {};

    if (newUrlList?.length) {
      if (newUrlList.length === 1) {
        images.push({
          ...item,
          url: newUrlList[0],
          checkedInfo: undefined,
          isCorrected: true,
        });
      } else {
        // 可能会被切割成多张图片
        newUrlList.forEach((url) => {
          let canAddExtraImage = true;

          if (maxCount && originImageCount + addImageCount > maxCount) {
            /**
             * addImageCount 从 0 开始，所以这里是 >
             */
            canAddExtraImage = false;
          }

          if (canAddExtraImage) {
            addImageCount++;
            const uploadFile = echoUploadImg(url) as NewUploadFile;

            images.push({
              ...uploadFile,
              isCorrected: true,
            });
          }
        });
      }
    } else {
      images.push(item);
    }
  });

  return images;
};

export type SingleSpecList = Array<{ img?: NewUploadFile[] }>;
export type MultipleSpecList = Record<string, Array<{ img?: NewUploadFile[] }>>;

export const replaceSpecCorrectImages = (
  originSpec: SingleSpecList | undefined,
  correctImages: Array<{ originUrl: string; newUrlList: string[] }>,
  maxCount?: number,
): SingleSpecList => {
  const specList: SingleSpecList = [];

  (originSpec ?? []).forEach((spec) => {
    if (spec.img?.length) {
      specList.push({
        ...spec,
        img: replaceCommonCorrectImages(spec.img, correctImages, maxCount),
      });
    } else {
      specList.push(spec);
    }
  });

  return specList;
};

export const replaceMultipleSpecCorrectImages = (
  originSpec: MultipleSpecList | undefined,
  correctImages: Array<{ originUrl: string; newUrlList: string[] }>,
  maxCount?: number,
): MultipleSpecList => {
  const specList: MultipleSpecList = {};

  Object.entries(originSpec ?? {}).forEach(([key, value]) => {
    specList[key] = replaceSpecCorrectImages(
      value ?? [],
      correctImages,
      maxCount,
    );
  });

  return specList;
};

export const formatSingleSpecImages = (specList?: SingleSpecList) => {
  return (
    specList
      ?.filter((item) => item.img?.[0]?.url)
      .map((item) => item.img![0]) ?? []
  );
};

export const formatMultipleSpecImages = (specList?: MultipleSpecList) => {
  return Object.values(specList ?? {})
    .flat()
    .filter((item) => item.img?.[0]?.url)
    .map((item) => item.img![0]);
};
