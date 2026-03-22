import type { YTRequest } from '@slt/net';
import type { ResourceListDTO } from './resource.interface';

/**
 * 获取所有的菜单及按钮
 */
export const resourceListAll = (): YTRequest<ResourceListDTO[]> => {
  return {
    url: '/iac/resource/list/all',
  };
};
