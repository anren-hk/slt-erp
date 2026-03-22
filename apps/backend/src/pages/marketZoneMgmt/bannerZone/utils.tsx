import type { CommonRecord } from '@slt/base-utils';
import {
  MarketBannerHookType,
  type BmsBannerBossAddOrUpdateParams,
  type BmsBannerBossDetailByIdDTO,
  type MarketBannerZoneType,
} from '@slt/services';
import { UploadStatus, type UploadFile } from '@slt/upload-core';
import { isNil } from 'lodash-es';
import type { TableRowMoveProps } from '../TableRowMove';
import type { BannerZoneAddOrEditFormData } from '../types';

export const genUploadFile = (url: string): UploadFile => {
  return {
    url,
    uid: url,
    name: url,
    status: UploadStatus.Done,
  } as UploadFile;
};

/** 新增/编辑弹窗 - 构造请求参数 */
export const formatAddOrEditParams = (
  formValues: BannerZoneAddOrEditFormData,
  zoneType: MarketBannerZoneType,
  id?: string,
): BmsBannerBossAddOrUpdateParams => {
  const {
    effectiveTimeRange,
    pcImg,
    wxMicroAppImg,
    hookContent,
    hookType,
    ...restValues
  } = formValues;
  const params = {
    ...restValues,
    ...effectiveTimeRange,
    id,
    type: zoneType,
    pcImg: pcImg?.[0]?.url,
    wxMicroAppImg: wxMicroAppImg?.[0]?.url,
    hookType,
    hookContent: Array.isArray(hookContent) ? hookContent.at(-1) : hookContent,
  };

  if (
    [
      MarketBannerHookType['商品详情'],
      MarketBannerHookType['供应商分销商城'],
    ].includes(hookType) &&
    Object.prototype.toString.call(hookContent) === '[object Object]'
  ) {
    params.hookContent = hookContent?.value;
  }

  return params;
};

/** 编辑弹窗 - 回显数据 */
export const formatFormValues = (
  data: BmsBannerBossDetailByIdDTO,
): BannerZoneAddOrEditFormData => {
  const {
    startTime,
    endTime,
    pcImg,
    wxMicroAppImg,
    noExpiration = false,
    hookType,
    hookContent,
    marketGoodsSpuName,
    companyName,
    ...restValues
  } = data;

  const result: BannerZoneAddOrEditFormData = {
    ...restValues,
    hookContent,
    hookType,
    effectiveTimeRange: {
      startTime,
      endTime,
      noExpiration,
    },
    pcImg: pcImg ? [genUploadFile(pcImg)] : undefined,
    wxMicroAppImg: wxMicroAppImg ? [genUploadFile(wxMicroAppImg)] : undefined,
  };

  if (hookType === MarketBannerHookType['商品详情']) {
    result.hookContent = hookContent
      ? { label: marketGoodsSpuName, value: hookContent }
      : undefined;
  } else if (hookType === MarketBannerHookType['供应商分销商城']) {
    result.hookContent = hookContent
      ? { label: companyName, key: hookContent }
      : undefined;
  }

  return result;
};

/** 置顶/上移/下移 */
export const handleMoveParams = <DataType extends CommonRecord>(p: {
  dataSource: Array<DataType>;
  index: number;
  opt: TableRowMoveProps['opt'];
}): { prevId?: string; nextId?: string } => {
  const { dataSource, index, opt } = p;

  let prevId: string | undefined;
  let nextId: string | undefined;

  switch (opt) {
    case 'top': {
      nextId = dataSource.at(0)?.id;
      break;
    }
    case 'up': {
      const prevIndex = index - 2 >= 0 ? index - 2 : undefined;
      const nextIndex = index - 1;
      prevId = !isNil(prevIndex) ? dataSource.at(prevIndex)?.id : undefined;
      nextId = dataSource.at(nextIndex)?.id;
      break;
    }
    case 'down': {
      const prevIndex = index + 1;
      const nextIndex = index + 2 < dataSource.length ? index + 2 : undefined;
      prevId = dataSource.at(prevIndex)?.id;
      nextId = !isNil(nextIndex) ? dataSource.at(nextIndex)?.id : undefined;
      break;
    }
  }

  return { prevId, nextId };
};
