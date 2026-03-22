import { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { correctNumPrecision } from '@slt/base-utils';
import { blobToFile } from '@slt/utils';
import {
  defaultCropStyle,
  defaultCropSize,
  minRatio,
  maxRatio,
  step,
  PictureFormat,
  CropperPanelType,
  defaultAspectRatio,
  cutList,
} from '../data';
import type {
  AspectRatioInfo,
  CropOriginParams,
  CropperContainerInfo,
  ExtraDTO,
  ImageCropperProps,
  ItemDTO,
} from '../type';
import { useUploadFn } from './useUploadFn';
import { getImageSuffix } from '../utils';
import { useImageCompress } from './useImageCompress';
import { msgInfo } from '../../message/Message';

export const useImageCropper = (props: ImageCropperProps) => {
  const {
    defaultActiveKey = CropperPanelType.Size,
    pictureFormat,
    maxSize,
    minWidthHeight,
    whRatio,
    cropCallback,
  } = props;
  const [originImgInfo, setOriginImgInfo] = useState<CropOriginParams>({});
  const [visible, setVisible] = useState(false);
  const [imgLoading, setImgLoading] = useState(false);
  const [cropStyle, setCropStyle] = useState(defaultCropStyle);
  const [activeKey, setActiveKey] = useState(defaultActiveKey);
  /**裁剪框比例 */
  const [aspectRatio, setAspectRatio] =
    useState<AspectRatioInfo>(defaultAspectRatio);
  /**画布缩放比例 */
  const [containerRatio, setContainerRatio] = useState(1);
  /**锁定宽高比例 */
  const [lockRatio, setLockRatio] = useState(false);
  /**裁剪区域像素 */
  const [cropSizeInfo, setCropSizeInfo] = useState<ExtraDTO>(defaultCropSize);
  /**校正度数 */
  const [rotate, setRotate] = useState(0);

  const containerRef = useRef<CropperContainerInfo | null>(null);
  const cropperRef = useRef<any>(null);

  const { url } = originImgInfo ?? {};

  const newPictureFormat = useMemo(
    () =>
      pictureFormat?.length
        ? pictureFormat?.map((item) => {
            const value = `image/${item.substring(1)}`;
            return value === PictureFormat.JPG ? PictureFormat.JPEG : value;
          })
        : undefined,
    [pictureFormat],
  );

  const handleAfterUpload = (url: string) => {
    const { uid } = originImgInfo;
    cropCallback({ uid, url });
    onCancel();
  };

  const { loading: uploadLoading, handleUploadAliOSS } =
    useUploadFn(handleAfterUpload);

  const {
    compressLoading,
    form,
    showInitialQuality,
    compressProgress,
    handleCompress,
  } = useImageCompress({
    url,
    pictureFormat: newPictureFormat,
    maxSize,
    minWidthHeight,
    compressCallback: handleUploadAliOSS,
  });

  useEffect(() => {
    form.setFieldsValue({
      maxWidthOrHeight: cropSizeInfo.width,
    });
  }, [cropSizeInfo.width, form]);

  const onActiveKeyChange = useCallback((activeKey: string | string[]) => {
    setActiveKey(activeKey as CropperPanelType);
  }, []);

  const computeOriginRatio = useCallback(() => {
    const width = cropperRef?.current?.width;
    const height = cropperRef?.current?.height;
    return correctNumPrecision(width / height);
  }, []);

  /**设置裁剪框比例 */
  const onRatioChange = useCallback(
    (item: ItemDTO) => {
      if (item) {
        const { key, value } = item;
        const ratio = value === 'originRatio' ? computeOriginRatio() : value;
        setAspectRatio({ key, value });
        cropperRef?.current?.cropper?.setAspectRatio(ratio);
      }
    },
    [computeOriginRatio],
  );

  /**旋转 */
  const onRotateChange = useCallback(
    (type: string, value?: string | number) => {
      cropperRef?.current?.cropper?.[type](value);
    },
    [],
  );

  /**水平、垂直翻转 */
  const onScaleChange = useCallback((item: ItemDTO) => {
    const { value } = item;
    const { scaleX, scaleY } = cropperRef?.current?.cropper?.getData() || {};
    const x = scaleX === 1 ? -1 : 1;
    const y = scaleY === 1 ? -1 : 1;
    const val = value === 'horizontal' ? x : y;
    const fn = value === 'horizontal' ? 'scaleX' : 'scaleY';
    cropperRef?.current?.cropper?.[fn](val);
  }, []);

  /**图片宽高改变 */
  const onSizeChange = useCallback(
    (type: string, value: number | null) => {
      value = value ?? 1;
      const { width = 0, height = 0 } = cropSizeInfo;
      let newSizeInfo = { ...cropSizeInfo, [type]: value };
      /**锁定宽高比例 */
      if (lockRatio) {
        const aspectRatio = correctNumPrecision(width / height);
        newSizeInfo = { [type]: value };
        if (type === 'width') {
          newSizeInfo.height = correctNumPrecision(value / aspectRatio);
        } else {
          newSizeInfo.width = correctNumPrecision(value * aspectRatio);
        }
      }

      setCropSizeInfo(newSizeInfo);
    },
    [cropSizeInfo, lockRatio],
  );

  /**锁定宽高比 */
  const onLockRatioChange = useCallback((checked: boolean) => {
    setLockRatio(checked);
  }, []);

  /**推荐尺寸 */
  const onRecommendSizeChange = useCallback(
    (item: ItemDTO) => {
      const { width = 0, height = 0 } = item?.extra ?? {};
      const cropperObj = cropperRef?.current?.cropper;
      cropperObj.reset();

      const { naturalWidth: naturalW, naturalHeight: naturalH } =
        cropperObj?.getImageData() || {};

      //设置缩放比例为1:1
      onRatioChange(defaultAspectRatio);

      /**如果裁剪像素大于图片原本像素，需要缩放图片*/
      if (width > naturalW || height > naturalH) {
        const scaleWidth = width / naturalW;
        const scaleHeight = height / naturalH;
        const scale = Math.max(scaleWidth, scaleHeight);
        cropperObj?.zoom(-scale);
      }

      const { width: containerW, height: containerH } =
        cropperObj?.getContainerData() || {};
      const { width: realW, height: realH } = cropperObj?.getData() || {};
      const { width: cropW, height: cropH } =
        cropperObj?.getCropBoxData() || {};

      /**当前cropBox与实际得到像素的宽高比例 */
      const ratioW = cropW / realW;
      const ratioH = cropH / realH;
      /**新的CropBox的宽高 */
      const currentCropW = width * ratioW;
      const currentCropH = height * ratioH;
      /**CropBox的left,top偏移量，水平垂直居中 */
      const left = correctNumPrecision((containerW - currentCropW) / 2);
      const top = correctNumPrecision((containerH - currentCropH) / 2);

      /**设置实际裁剪像素 */
      cropperObj?.setData({
        width,
        height,
      });
      /**设置cropBox偏移位置，水平垂直居中 */
      cropperObj?.setCropBoxData({
        left,
        top,
      });
    },
    [onRatioChange],
  );

  /**放大、缩小画布 */
  const handleScaleCanvas = useCallback(
    (type: string, value?: number) => {
      const cropperRefObj = cropperRef?.current?.cropper;
      const { width = 0, height = 0 } = containerRef.current ?? {};
      if (containerRatio < minRatio || containerRatio > maxRatio) {
        msgInfo('缩放比例为10%-300%');
        return;
      }
      let ratio =
        type === 'decrease'
          ? correctNumPrecision(containerRatio - step)
          : correctNumPrecision(containerRatio + step);

      /**选择缩放比 */
      if (type === 'custom' && value) {
        ratio = value;
      }

      const newW = correctNumPrecision(width * ratio);
      const newH = correctNumPrecision(height * ratio);
      setContainerRatio(ratio);
      setCropStyle({
        width: newW + 'px',
        height: newH + 'px',
      });
      cropperRefObj?.replace(url);
      setImgLoading(true);
    },
    [containerRatio, url],
  );

  const onRotateValueChange = useCallback((value: number) => {
    setRotate(value);
  }, []);

  const handleChange = useCallback(
    (type: string, item: ItemDTO) => {
      switch (type) {
        case 'setAspectRatio': {
          onRatioChange(item);
          break;
        }
        case 'rotate':
        case 'rotateTo': {
          onRotateChange(type, item.value);
          break;
        }
        case 'scale': {
          onScaleChange(item);
          break;
        }
        case 'recommendSize': {
          onRecommendSizeChange(item);
          break;
        }
        default: {
          null;
        }
      }
    },
    [onRatioChange, onRecommendSizeChange, onRotateChange, onScaleChange],
  );

  /**cropper初始化加载完毕 */
  const handleReady = useCallback(() => {
    const cropperRefObj = cropperRef?.current?.cropper;
    if (!containerRef?.current) {
      const { width, height } = cropperRefObj?.getContainerData() ?? {};
      containerRef.current = { width, height };
    }

    setImgLoading(false);
  }, []);

  /**裁剪回调 */
  const onCrop = useCallback(() => {
    const cropperRefObj = cropperRef?.current?.cropper;
    const { width, height } = cropperRefObj?.getData() ?? {};
    setCropSizeInfo({
      width: correctNumPrecision(width),
      height: correctNumPrecision(height),
    });
  }, []);

  /**重置画布 */
  const onResetCropper = useCallback(() => {
    const { width, height } = cropStyle;
    const cropperRefObj = cropperRef?.current?.cropper;
    cropperRefObj?.reset();
    onRatioChange(defaultAspectRatio);
    setRotate(0);
    setContainerRatio(1);
    setCropStyle(defaultCropStyle);
    if (width !== '100%' || height !== '100%') {
      setImgLoading(true);
      cropperRefObj?.replace(url);
    }
  }, [cropStyle, onRatioChange, url]);

  const getAspectRatioValue = useCallback((whRatio?: string) => {
    if (whRatio) {
      const item = cutList.find((item) => item.key === whRatio);
      if (item) {
        setAspectRatio({ key: item.key, value: item.value });
      }
    }
  }, []);

  const showModal = useCallback(
    (params: CropOriginParams) => {
      const { defaultActiveKey = CropperPanelType.Size, ...rest } = params;
      getAspectRatioValue(whRatio);
      setActiveKey(defaultActiveKey);
      setOriginImgInfo(rest);
      setImgLoading(true);
      setVisible(true);
    },
    [getAspectRatioValue, whRatio],
  );

  const onCancel = useCallback(() => {
    const cropperRefObj = cropperRef?.current?.cropper;
    cropperRefObj?.destroy();
    cropperRefObj?.reset();
    containerRef.current = null;
    form.resetFields();
    setVisible(false);
    setLockRatio(false);
    setAspectRatio(defaultAspectRatio);
    setRotate(0);
    setOriginImgInfo({});
    setContainerRatio(1);
    setCropSizeInfo(defaultCropSize);
    setCropStyle(defaultCropStyle);
    setActiveKey(defaultActiveKey);
  }, [defaultActiveKey, form]);

  const onOk = useCallback(async () => {
    cropperRef?.current?.cropper
      ?.getCroppedCanvas({ fillColor: '#fff' })
      .toBlob((blob: BlobPart) => {
        const file = blobToFile(blob);
        file && handleCompress(file);
      }, getImageSuffix(url));
  }, [handleCompress, url]);

  const spinTip = useMemo(() => {
    if (compressLoading) {
      return `图片处理中${compressProgress}%`;
    } else if (uploadLoading) {
      return '图片上传中';
    }
  }, [compressLoading, uploadLoading, compressProgress]);

  const confirmLoading = compressLoading || uploadLoading;

  return {
    containerRef,
    cropperRef,
    originImgInfo,
    visible,
    imgLoading,
    cropStyle,
    form,
    activeKey,
    aspectRatio,
    rotate,
    lockRatio,
    cropSizeInfo,
    showInitialQuality,
    containerRatio,
    confirmLoading,
    spinTip,
    onActiveKeyChange,
    onSizeChange,
    onLockRatioChange,
    onRotateValueChange,
    handleChange,
    onResetCropper,
    handleScaleCanvas,
    showModal,
    onCancel,
    onOk,
    onCrop,
    handleReady,
  };
};
