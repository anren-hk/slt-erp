import { createContext, useContext } from 'react';
import type { FormInstance } from 'antd';
import { CropperPanelType, defaultAspectRatio, defaultCropSize } from './data';
import type { AspectRatioInfo, ItemDTO } from './type';

type ImageCropperProviderInitValues = {
  form: FormInstance | undefined;
  activeKey: CropperPanelType;
  showRecommendSize: boolean;
  aspectRatio: AspectRatioInfo;
  rotate: number;
  lockRatio: boolean;
  cropSizeInfo: { width?: number; height?: number };
  showInitialQuality: boolean;
  containerRatio: number;
  onActiveKeyChange?: (key: string | string[]) => void;
  onSizeChange?: (type: string, value: number | null) => void;
  onLockRatioChange?: (checked: boolean) => void;
  onRotateValueChange?: (value: number) => void;
  handleChange?: (type: string, item: ItemDTO) => void;
  onResetCropper?: () => void;
  handleScaleCanvas?: (type: string, value?: number) => void;
  onCancel?: () => void;
  onOk?: () => void;
  onCrop?: () => void;
  handleReady?: () => void;
};

const initValues = {
  form: undefined,
  activeKey: CropperPanelType.Size,
  showRecommendSize: false,
  aspectRatio: defaultAspectRatio,
  rotate: 0,
  lockRatio: false,
  cropSizeInfo: defaultCropSize,
  showInitialQuality: false,
  containerRatio: 1,
};

export const ImageCropperProvider =
  createContext<ImageCropperProviderInitValues>(initValues);

export const useImageCropperProvider = () => useContext(ImageCropperProvider);
