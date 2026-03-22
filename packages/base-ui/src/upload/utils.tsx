import type { FormItemProps } from 'antd';
import type { Accept } from 'react-dropzone';
import { isObject } from 'lodash-es';
import type { UploadFile } from '@slt/upload-core';
import {
  FROM_ITEM_ERROR_PLACEHOLDER,
  UploadTypeEnum,
  defaultVideoSuffix,
  excelAcceptNameArr,
  pdfAcceptNameArr,
  wordAcceptNameArr,
} from './constants';
import type { BasicImageInfoDTO, ImageCheckedInfo } from './checkImage/type';
import { IconFont } from '../iconFont/IconFont';
import { PaperClipOutlined } from '@ant-design/icons';

/** 根据传入的类型得到 具体的MIME类型 */
export const getMIMEType = (canUploadType: string[]) => {
  let accept = {};

  if (canUploadType.includes(UploadTypeEnum.Image)) {
    accept = {
      'image/gif': ['.gif'],
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
    };
  }
  if (canUploadType.includes(UploadTypeEnum.Video)) {
    accept = {
      ...accept,
      'video/ogg': defaultVideoSuffix,
    };
  }

  return accept;
};

/** 获取文件对应图标 */
export const getFileIcon = (file: UploadFile, isDrop = false) => {
  if (wordAcceptNameArr.includes(file.type)) {
    return (
      <IconFont
        className="text-lg"
        style={
          isDrop
            ? {
                fontSize: 32,
              }
            : undefined
        }
        type="icon-ColorWord"
      />
    );
  }
  if (excelAcceptNameArr.includes(file.type)) {
    return (
      <IconFont
        className="text-lg"
        style={
          isDrop
            ? {
                fontSize: 32,
              }
            : undefined
        }
        type="icon-ColorExcel"
      />
    );
  }
  if (pdfAcceptNameArr.includes(file.type)) {
    return (
      <IconFont
        className="text-lg"
        style={
          isDrop
            ? {
                fontSize: 32,
              }
            : undefined
        }
        type="icon-ColorPdf"
      />
    );
  }
  return (
    <PaperClipOutlined
      className="text-lg text-description"
      style={
        isDrop
          ? {
              fontSize: 32,
            }
          : undefined
      }
    />
  );
};

/**获取支持上传类型的具体后缀 */
export const getSupportType = (
  canUploadType: string[],
  customUploadType?: Accept,
) => {
  if (customUploadType && isObject(customUploadType)) {
    return Object.values(customUploadType).flat();
  }

  let supportTypeList: string[] = [];
  if (canUploadType.includes(UploadTypeEnum.Image)) {
    supportTypeList = ['.gif', '.png', '.jpg', '.jpeg'];
  }
  if (canUploadType.includes(UploadTypeEnum.Video)) {
    supportTypeList = [...supportTypeList, ...defaultVideoSuffix];
  }

  return supportTypeList;
};

/** 判断是不是视频 是视频返回 true */
export const handleJudgeIsVideo = (file: {
  type: string;
  url?: string;
}): boolean => {
  const [uploadType] = file?.type?.split('/') || [];
  const suffix = getSourceSuffix(file?.url);
  return (
    UploadTypeEnum.Video === uploadType?.toLowerCase() ||
    defaultVideoSuffix?.includes(suffix)
  );
};

/** 获取资源类型后缀 */
export const getSourceSuffix = (url?: string) => {
  const [suffix] = url?.split('.')?.reverse() || [];
  return suffix?.toLocaleLowerCase() ? `.${suffix?.toLocaleLowerCase()}` : '';
};

/**
 * 根据视频链接获取视频的第一帧 用作封面展示
 * @param url - 视频链接
 * @returns Promise<string>
 * @example
 * input: https://yuntisyscdn.bookln.cn/webserver/slt/commFileUpload/65c15353-9522-4940-b66b-af35cb4330e9.mp4
 * output: data:image/jpeg;base64,xxxxxxx
 */
export function getVideoBase64(
  url: string,
  params = { width: 80, height: 45 },
) {
  return new Promise<string>(function (resolve, reject) {
    let dataURL = '';
    const video = document.createElement('video');
    video.setAttribute('crossOrigin', 'anonymous'); //处理跨域
    video.setAttribute('src', url);
    video.setAttribute('width', String(params.width));
    video.setAttribute('height', String(params.height));
    video.setAttribute('preload', 'auto');
    video.addEventListener('loadeddata', function () {
      const canvas = document.createElement('canvas'),
        width = video.width, //canvas的尺寸和图片一样
        height = video.height;
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d')?.drawImage(video, 0, 0, width, height); //绘制canvas
      dataURL = canvas.toDataURL('image/jpeg'); //转换为base64
      resolve(dataURL);
    });

    video.addEventListener('error', function (error) {
      reject(error);
    });
  });
}

/**表单校验是否存在不符合要求的图片 */
export const imageValidatorRules: FormItemProps['rules'] = [
  {
    validator: (_: any, list: (UploadFile & ImageCheckedInfo)[]) => {
      if (list?.some((item) => item?.checkedInfo?.result === false)) {
        // 需要占位，不让无法撑开formItem
        return Promise.reject(new Error(FROM_ITEM_ERROR_PLACEHOLDER));
      }
      return Promise.resolve();
    },
  },
];

const imageSizeMap = new Map<string, BasicImageInfoDTO>();

/**
 * 获取图片信息
 * - 优先通过 OSS 获取图片信息
 * - 如果 OSS 获取失败，则：
 *   - 通过 Image 获取图片宽高
 *   - 通过 fetch 获取图片大小和格式(可能存在跨域问题)
 */
export const getImageInfo = async (url: string): Promise<BasicImageInfoDTO> => {
  if (imageSizeMap.has(url)) {
    return imageSizeMap.get(url)!;
  }

  try {
    const response = await fetch(`${url}?x-oss-process=image/info`);
    if (!response.ok) {
      throw new Error('');
    }

    const data = await response.json();
    const { Format, FileSize, ImageWidth, ImageHeight } = data;

    if (Format && FileSize && ImageWidth && ImageHeight) {
      const value: BasicImageInfoDTO = {
        type: Format.value,
        size: Number(FileSize.value) || 0,
        width: Number(ImageWidth.value) || 0,
        height: Number(ImageHeight.value) || 0,
      };

      imageSizeMap.set(url, value);

      return value;
    }

    throw new Error('');
  } catch (error) {
    const { type, width, height } = await getImageSize(url);

    return {
      type: type || undefined,
      size: 0,
      width: width || 0,
      height: height || 0,
    };
  }
};

/** 获取图片尺寸 */
export const getImageSize = async (url: string): Promise<BasicImageInfoDTO> => {
  let type: string | undefined = undefined;
  let size: number | undefined = 0;

  try {
    const response = await fetch(url, { method: 'HEAD' });

    if (response.ok) {
      const headersObj = Object.fromEntries(response.headers.entries());
      type = headersObj['content-type'].split('/').pop()?.toLowerCase();
      size = Number(headersObj['content-length']);
    } else {
      type = url.split('.').pop()?.toLowerCase();
      size = 0;
    }
  } catch {
    //
  }

  return new Promise((resolve) => {
    const image = new Image();

    image.onload = () => {
      const value: BasicImageInfoDTO = {
        type: type,
        size,
        width: image.width,
        height: image.height,
      };

      imageSizeMap.set(url, { width: image.width, height: image.height });
      resolve(value);
    };

    image.onerror = () => {
      resolve({
        type: type,
        size: size,
        width: 0,
        height: 0,
      });
    };

    image.src = url;
  });
};

export const imageValidatorAllMaxSizeRules = async (
  size: {
    maxW?: number;
    maxH?: number;
  },
  list: UploadFile[],
) => {
  const imageSizeList = await Promise.all(
    list
      .filter((item) => item.url)
      .map(async (item) => {
        const { width, height } = await getImageInfo(item.url!);
        return { width, height };
      }),
  );

  const imagesWidth = imageSizeList
    .map((item) => item.width)
    .reduce((a, b) => (a ?? 0) + (b ?? 0), 0) as number;
  const imagesHeight = imageSizeList
    .map((item) => item.height)
    .reduce((a, b) => (a ?? 0) + (b ?? 0), 0) as number;

  if (size.maxW && imagesWidth > size.maxW) {
    return Promise.reject(
      `图片宽度总和不得超过 ${size.maxW}px（您已上传的图片宽度为 ${imagesWidth}px）`,
    );
  }
  if (size.maxH && imagesHeight > size.maxH) {
    return Promise.reject(
      `图片高度总和不得超过 ${size.maxH}px（您已上传的图片高度为 ${imagesHeight}px）`,
    );
  }
  return Promise.resolve();
};

export const getFileListByClipboard = async () => {
  try {
    // 读取剪切板内容（异步 API）
    const items = await navigator.clipboard.read();
    const files: File[] = [];

    for (const item of items) {
      for (const type of item.types) {
        if (type.startsWith('image/')) {
          const blob = await item.getType(type);
          // blob 转为 File
          const file = new File([blob], `clipboard-${Date.now()}.png`, {
            type: blob.type,
          });
          files.push(file);
        }
      }
    }

    return files;
  } catch {
    return [];
  }
};
