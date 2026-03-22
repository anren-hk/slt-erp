import type { PublisherInfoVo, PublisherSearchParam } from './publisher.type';
import type { YTRequest } from '@slt/net';
import { type CommonSelectEnumString } from '@slt/utils';

// 新增、修改出版社
export const publisherMerchantCreateOrUpdate = (
  data: PublisherInfoVo,
): YTRequest<string> => {
  return {
    url: '/basic/publisher/merchant/create/or/update',
    data,
  };
};

// 分页查询出版社
export const publisherMerchantPageQuery = (
  data?: PublisherSearchParam,
): YTRequest<any> => {
  return {
    url: '/basic/publisher/merchant/page/query',
    data,
  };
};

// 批量删除和单个出版社删除
export const publisherMerchantBatchDelete = (data?: {
  idList: string[];
}): YTRequest<boolean> => {
  return {
    url: '/basic/publisher/merchant/batch/delete',
    data,
  };
};

// 批量修改启用状态
export const publisherMerchantBatchUpdateEnable = (data?: {
  idList: string[];
  enable: boolean;
}): YTRequest<boolean> => {
  return {
    url: '/basic/publisher/merchant/batch/update/enable',
    data,
  };
};

// 编辑出版社
export const publisherMerchantQuery = (data: {
  id: string;
}): YTRequest<PublisherInfoVo> => {
  return {
    url: '/basic/publisher/merchant/query',
    data,
  };
};

/** 下拉选择出版社 */
export const publisherMerchantSelect = (data?: {
  searchKey?: string;
  enable?: boolean;
}): YTRequest<CommonSelectEnumString> => {
  return {
    url: '/basic/publisher/merchant/select/input',
    data,
  };
};
