import { useCallback } from 'react';
import { isEmpty, isNil } from 'lodash-es';
import { UploadStatus } from '@slt/upload-core';
import { BYTES_IN_MB } from '../constants';
import type {
  NewUploadFile,
  FileUploadLimitRules,
  ImageUploadLimitRules,
} from './type';
import { CropperPanelType } from '../../ImageCropper/data';
import { getImageInfo } from '../utils';

// 0.001% 的误差范围
const RATIO_EPSILON = 0.00001;

const checkImageSize = (
  imgSize: { width: number; height: number },
  imgLimitRules: ImageUploadLimitRules,
) => {
  const { width: imgWidth, height: imgHeight } = imgSize;
  const { maxImageSize, minImageSize } = imgLimitRules;

  if (!isEmpty(maxImageSize)) {
    // 处理限制图片最大宽高的情况(例：图片宽必须大于600, 高必须大于400)
    const { width: maxWidth, height: maxHeight } = maxImageSize;
    if (!isNil(maxWidth) && imgWidth > maxWidth) {
      return false;
    }

    if (!isNil(maxHeight) && imgHeight > maxHeight) {
      return false;
    }
  }

  if (!isEmpty(minImageSize)) {
    // 处理限制图片最小宽高的情况(例：图片宽必须小于600, 高必须小于400)
    const { width: minWidth, height: minHeight } = minImageSize;
    if (!isNil(minWidth) && imgWidth < minWidth) {
      return false;
    }

    if (!isNil(minHeight) && imgHeight < minHeight) {
      return false;
    }
  }

  return true;
};

export const useCheckImage = () => {
  /** 校验文件类型 */
  const checkFileType = useCallback((type: string, acceptSuffix: string[]) => {
    let fitUploadType = true;
    if (acceptSuffix?.length && type) {
      const newUploadType: string[] = acceptSuffix.filter(
        (item: string) => !!item,
      );
      const fileType = `.${type}`;
      fitUploadType = newUploadType.includes(fileType);
    }

    return fitUploadType;
  }, []);

  /**
   * @description 判断图片宽高或比例是否符合要求
   * @param { imgWidth, imgHeight } 图片宽度imgWidth, 图片高度imgHeight
   * @param { maxImageSize, minImageSize, whRatio } 最大宽高maxImageSize, 最小宽高minImageSize, 宽高比whRatio
   * @return 返回一个boolean
   */
  const judgeImgIsEligible = useCallback(
    (
      { imgWidth, imgHeight }: { imgWidth: number; imgHeight: number },
      {
        maxImageSize,
        minImageSize,
        whRatio,
        ratioSpecificLimits,
      }: ImageUploadLimitRules,
    ) => {
      let validImageRule = true;

      if (whRatio?.length) {
        // 处理宽高比例是否满足其中一个(例：['1:1','3:4'])
        const result = whRatio?.find((item) => {
          const [width, height] = item.split(':') || [];
          const targetRatio = Number(width) / Number(height);
          const currentRatio = Number(imgWidth) / Number(imgHeight);
          return Math.abs(currentRatio - targetRatio) <= RATIO_EPSILON;
        });

        if (!result) {
          validImageRule = false;
        } else if (ratioSpecificLimits?.[result]) {
          const { maxImageSize, minImageSize } = ratioSpecificLimits[result];
          const checkSizeResult = checkImageSize(
            { width: imgWidth, height: imgHeight },
            { maxImageSize, minImageSize },
          );

          if (!checkSizeResult) {
            validImageRule = false;
          }
        }
      }

      const checkSizeResult = checkImageSize(
        { width: imgWidth, height: imgHeight },
        { maxImageSize, minImageSize },
      );

      if (!checkSizeResult) {
        validImageRule = false;
      }

      return validImageRule;
    },
    [],
  );

  /** 校验文件 */
  const checkFileByRules = useCallback(
    async (file: NewUploadFile, rules?: FileUploadLimitRules) => {
      const newFile = Array.isArray(file) ? file[0] : file;

      if (!rules) {
        return {
          ...newFile,
          checkedInfo: {
            result: true,
          },
        };
      }

      const {
        type,
        size,
        width = 0,
        height = 0,
      } = (await getImageInfo(newFile.url)) || {};

      const {
        maxSize,
        minSize,
        acceptSuffix,
        minImageSize,
        maxImageSize,
        whRatio,
        ratioSpecificLimits,
      } = rules;

      const errorList: string[] = [];
      const defaultActiveKey: string[] = [];

      /** 图片格式验证 */
      if (acceptSuffix && type && !checkFileType(type, acceptSuffix)) {
        errorList.push('格式不符');
        defaultActiveKey.push(CropperPanelType.Format);
      }

      /** 文件大小验证 */
      if (size) {
        if (
          (maxSize && !(size <= BYTES_IN_MB * Number(maxSize))) ||
          (minSize && !(size >= BYTES_IN_MB * Number(minSize)))
        ) {
          errorList.push('大小不符');
          defaultActiveKey.push(CropperPanelType.Format);
        }
      }

      /** 文件尺寸验证 */
      const fitSize = judgeImgIsEligible(
        {
          imgWidth: width,
          imgHeight: height,
        },
        { maxImageSize, minImageSize, whRatio, ratioSpecificLimits },
      );

      if (!fitSize) {
        errorList.push('尺寸不符');
        defaultActiveKey.push(CropperPanelType.Size);
      }

      return {
        ...newFile,
        checkedInfo: {
          errorList,
          result: errorList.length === 0,
          defaultActiveKey: defaultActiveKey[0] ?? CropperPanelType.Size,
        },
      };
    },
    [checkFileType, judgeImgIsEligible],
  );

  /** 获取检验完成的文件列表 */
  const getCheckedImageList = useCallback(
    async (fileList?: NewUploadFile[], rules?: FileUploadLimitRules) => {
      if (!fileList || fileList.length === 0) {
        return [];
      }

      const promises: Promise<NewUploadFile>[] = fileList.reduce(
        (pre: Promise<NewUploadFile>[], file: NewUploadFile) => {
          const { checkedInfo } = file;
          if (
            !checkedInfo?.result &&
            file.status === UploadStatus.Done &&
            file.url
          ) {
            pre.push(checkFileByRules(file, rules));
          } else {
            // 正在上传的图片无需验证
            pre.push(Promise.resolve(file));
          }
          return pre;
        },
        [],
      );
      const newFileList = await Promise.all(promises);
      return newFileList;
    },
    [checkFileByRules],
  );

  return {
    getCheckedImageList,
  };
};
