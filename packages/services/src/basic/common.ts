import type { YTRequest } from '@slt/net';
import type { PlatformVO } from '../common.types';
import type { FileUploadOssConfig } from './common.interface';

/**
 * 获取阿里云上传参数
 */
export const queryFileUploadOssConfig = (): YTRequest<string> => {
  return {
    url: '/basic/comm/file/get/info',
  };
};

/** 获取所有平台 */
export const basicCommonPlatformList = (params?: {
  type?: number;
}): YTRequest<Array<PlatformVO>> => {
  return {
    url: `/basic/common/platform/list${params?.type ? `/${params?.type}` : ''}`,
    method: 'get',
  };
};

/**获取仓库（仅展示已启用且未关联云仓的仓库） */
export const basicCommonHeadersWarehouseMoreInput = (): YTRequest<any> => {
  return {
    url: '/basic/common/headers/warehouseMoreInput',
    method: 'get',
  };
};

/**业务员 */
export const basicCommonHeadersBusinessUserMoreInput = (): YTRequest<any> => {
  return {
    url: '/basic/common/headers/businessUserMoreInput',
  };
};
