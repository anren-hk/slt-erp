import type { CommonRecord } from '@slt/base-utils';
import type { YTRequest } from '@slt/net';

/** 文件夹查询 */
export const basicMaterialPackResourceFolders = (
  dirId: string | number,
): YTRequest<CommonRecord> => ({
  url: `/basic/resource/${dirId}/folders`,
  method: 'GET',
});

/** 素材包接口获取的临时token */
export const getMaterialFileUploadInfo = (): YTRequest<string> => ({
  url: `/basic/resource/upload/info`,
  method: 'GET',
});

/** 资源查询 */
export const getMaterialResourceSearch = (data: any): YTRequest<any> => ({
  url: '/basic/resource/search',
  data,
});

/** 租户资源容量信息 */
export const resourceCapacityInfo = (): YTRequest<CommonRecord> => ({
  url: `/basic/resource/capacity/info`,
  method: 'GET',
});

/** 上传资源 */
export const materialUpload = (data: any): YTRequest<CommonRecord> => ({
  url: `/basic/resource/upload`,
  data,
});
/** 预占容量 */
export const resourceCapacityPreOccupy = (
  data: any,
): YTRequest<CommonRecord> => ({
  url: `/basic/resource/capacity/pre/occupy`,
  data,
});

/** 删除资源 */
export const resourceCapacityDelete = (
  resId: string | number,
): YTRequest<CommonRecord> => ({
  url: `/basic/resource/${resId}/delete`,
});

/** 解压 */
export const resourceCapacityUncompress = (
  resId: string | number,
): YTRequest<CommonRecord> => ({
  url: `/basic/resource/${resId}/uncompress`,
});

/** 新增文件夹 */
export const resourceFolderAdd = (data: {
  name: string;
  dirId: number | string;
}): YTRequest<CommonRecord> => ({
  url: `/basic/resource/folder/add`,
  data,
});

/** 重命名 */
export const resourceFolderRename = (data: {
  name: string;
  resId: number | string | null;
}): YTRequest<CommonRecord> => ({
  url: `/basic/resource/rename`,
  data,
});

/**获取系统匹配的素材包 */
export const resourceAssociateSystemMatchingList = (data: {
  searchKey: string;
  sortType: number | string;
}): YTRequest<CommonRecord> => ({
  url: `/basic/resource/associate/system/matching/list`,
  data,
});

export const resourceAccess = (
  resId: string | number,
): YTRequest<CommonRecord> => ({
  url: `/basic/resource/${resId}/access`,
  method: 'GET',
});

/**批量删除资源 */
export const resourceResIdDelete = (data: {
  resIds: string;
}): YTRequest<CommonRecord> => ({
  url: `/basic/resource/resId/delete`,
  data,
});

/**打包下载文件 */
export const resourceDownload = (data: { resIds: string }): YTRequest<any> => ({
  url: `/basic/resource/download`,
  data,
});

/**获取所有的父级信息 */
export const resourceSearchParentPath = (resId: string) => ({
  url: `/basic/resource/search/${resId}/path`,
});
