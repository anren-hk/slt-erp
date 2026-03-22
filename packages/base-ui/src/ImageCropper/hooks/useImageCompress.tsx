import { useCallback, useEffect, useMemo, useState } from 'react';
import { Form } from 'antd';
import { isNil } from 'lodash-es';
import imageCompression from 'browser-image-compression';
import type { ImageCompressProps, ImageCompressValues } from '../type';
import { allowQualityTypes, PictureFormat } from '../data';
import { onMbToByte, getImageInfoByFile } from '../utils';
import { msgWarn } from '../../message/Message';

/**图片格式转换、大小压缩 */
export const useImageCompress = (props: ImageCompressProps) => {
  const { pictureFormat, maxSize, minWidthHeight, url, compressCallback } =
    props;
  const [compressLoading, setCompressLoading] = useState(false);
  const [compressProgress, setCompressProgress] = useState(0);

  const [form] = Form.useForm<ImageCompressValues>();
  const fileType = Form.useWatch('fileType', form);

  const initFieldsValue = useCallback(() => {
    const obj: {
      fileType?: PictureFormat;
      maxSizeMB?: number;
    } = {
      maxSizeMB: maxSize,
    };
    //当前图片格式若不符合，优先转jpeg
    if (pictureFormat?.length) {
      obj.fileType = pictureFormat?.includes(PictureFormat.JPEG)
        ? PictureFormat.JPEG
        : (pictureFormat?.[0] as PictureFormat);
    }

    form.setFieldsValue(obj);
  }, [form, maxSize, pictureFormat]);

  useEffect(() => {
    url && initFieldsValue();
  }, [url, initFieldsValue]);

  /**超过最大size */
  const onCheckFileSize = useCallback((value?: number, maxVal?: number) => {
    return !isNil(maxVal) && !isNil(value) && value > onMbToByte(+maxVal);
  }, []);

  /**低于最小宽高 */
  const onCheckFileMinWH = useCallback((value?: number, minVal?: number) => {
    return !isNil(minVal) && !isNil(value) && value < minVal;
  }, []);

  /**校验压缩后文件大小，最小宽高 */
  const checkCompressedFile = useCallback(
    async (file: File) => {
      if (pictureFormat?.length && !pictureFormat.includes(file.type)) {
        msgWarn('图片格式不符合');
        return;
      } else if (onCheckFileSize(file.size, maxSize)) {
        msgWarn(`图片大小不得超过${maxSize}MB`);
        return;
      } else if (!isNil(minWidthHeight)) {
        const { width, height } = (await getImageInfoByFile(file)) || {};
        const { width: minW, height: minH } = minWidthHeight;
        if (onCheckFileMinWH(width, minW)) {
          msgWarn(`图片宽度不得低于最小宽度${minW}`);
          return;
        } else if (onCheckFileMinWH(height, minH)) {
          msgWarn(`图片高度不得低于最小高度${minH}`);
          return;
        }
      }

      file && compressCallback(file);
    },
    [
      pictureFormat,
      maxSize,
      minWidthHeight,
      onCheckFileSize,
      compressCallback,
      onCheckFileMinWH,
    ],
  );

  /**开始压缩 */
  const startCompress = useCallback(
    async (file: File, values: ImageCompressValues) => {
      const {
        fileType,
        maxSizeMB,
        initialQuality,
        maxWidthOrHeight,
        alwaysKeepResolution,
      } = values;
      try {
        const options = {
          fileType,
          maxSizeMB,
          maxWidthOrHeight,
          initialQuality,
          alwaysKeepResolution,
          maxIteration: 50,
          useWebWorker: true,
          onProgress: setCompressProgress,
        };

        setCompressLoading(true);
        const compressedFile = await imageCompression(file, options).finally(
          () => {
            setCompressLoading(false);
            setCompressProgress(0);
          },
        );
        checkCompressedFile(compressedFile);
      } catch (error) {
        //
      }
    },
    [checkCompressedFile],
  );

  const handleCompress = useCallback(
    async (file: File) => {
      form.validateFields().then((values) => {
        const { fileType, maxSizeMB } = values;
        /**图片格式、大小不符合 */
        if (
          (!isNil(fileType) && file.type !== fileType) ||
          (!isNil(maxSizeMB) && file.size > onMbToByte(+maxSizeMB))
        ) {
          const params = {
            ...values,
            fileType: fileType || PictureFormat.JPEG,
            maxSizeMB,
          };
          startCompress(file, params);
        } else {
          checkCompressedFile(file);
        }
      });
    },
    [checkCompressedFile, form, startCompress],
  );

  /**图片质量仅针对格式为jpeg、webp才有效 */
  const showInitialQuality = useMemo(
    () => !!fileType && allowQualityTypes.includes(fileType),
    [fileType],
  );

  return {
    form,
    showInitialQuality,
    compressLoading,
    compressProgress,
    handleCompress,
  };
};
