import { UploadTypeEnum, type MediaUploadProps } from '@slt/base-ui';

export enum MarketZoneType {
  '广告banner专区' = '1',
  '活动banner专区' = '2',
  '内容专区' = '3',
}

export const bannerImageUploadProps: MediaUploadProps = {
  uploadType: [UploadTypeEnum.Image],
  maxCount: 1,
  multiple: false,
  maxSingleSize: 5,
};

/** 最大启用banner数量 */
export const maxEnableBannerCount = 10;
