import type {
  BmsContentZoneBossGetByIdVO,
  BmsContentZoneBossUpdateParams,
} from '@slt/services';
import { genUploadFile } from '../bannerZone/utils';
import type { ContentZoneAddOrEditFormData } from '../types';

/** 表单数据转为请求参数 */
export const formatQueryParams = (
  values: ContentZoneAddOrEditFormData,
  id: string,
): BmsContentZoneBossUpdateParams => {
  const { pcImg, wxImg, backgroundColor, ...restValues } = values;
  const pcImgUrl = pcImg?.[0]?.url;
  const wxImgUrl = wxImg?.[0]?.url;
  const bgColor =
    typeof backgroundColor === 'string'
      ? backgroundColor
      : backgroundColor?.toHexString();

  return {
    ...restValues,
    id,
    pcImg: pcImgUrl,
    wxImg: wxImgUrl,
    backgroundColor: bgColor,
  };
};

/** 请求参数转为表单数据 */
export const formatFormData = (
  data: BmsContentZoneBossGetByIdVO,
): ContentZoneAddOrEditFormData => {
  const { pcImg, wxImg, backgroundColor, ...restData } = data;

  return {
    ...restData,
    pcImg: pcImg ? [genUploadFile(pcImg)] : undefined,
    wxImg: wxImg ? [genUploadFile(wxImg)] : undefined,
    backgroundColor: backgroundColor || undefined,
  };
};
