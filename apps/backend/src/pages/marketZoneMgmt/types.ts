import type { CascaderOptionType, SingleColorType } from '@slt/base-ui';
import type {
  MarketBannerDisplayType,
  MarketBannerHookType,
  MarketBannerType,
  MarketContentTargetType,
} from '@slt/services';
import type { UploadFile } from '@slt/upload-core';

export type EffectiveTimeRange = {
  startTime?: string;
  endTime?: string;
  noExpiration?: boolean;
};

export type BannerZoneAddOrEditFormData = {
  name: string;
  bannerType: MarketBannerType;
  display: MarketBannerDisplayType;
  pcImg?: Array<UploadFile>;
  wxMicroAppImg?: Array<UploadFile>;
  effectiveTimeRange: EffectiveTimeRange;
  hookType: MarketBannerHookType;
  /** 传给后端以及详情接口返回的是string
   * 实际前端数据会有这几种
   * string
   * { label?: string; value: string } 商品详情
   * { key?: string; value: string } 供应商分销商城
   * Array<CascaderOptionType> 商品分类
   */
  hookContent?: any;
  remark?: string;
};

export enum BannerEnableType {
  '启用' = 1,
  '停用' = 2,
  '全部' = 0,
}

export type ContentZoneAddOrEditFormData = {
  name: string;
  targetType: MarketContentTargetType;
  pcImg: Array<UploadFile> | undefined;
  wxImg: Array<UploadFile> | undefined;
  backgroundColor: SingleColorType | undefined;
};
