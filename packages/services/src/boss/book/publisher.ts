import type { YTRequest } from '@slt/net';
import type { CommonSelectEnumString } from '@slt/utils';
export const bossBookPublisherPageQueryUrl = '/boss/book/publisher/page/query';

export const bossBookPublisherBatchEnable = (data: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/publisher/batch/enable',
    data,
  };
};

export const bossBookPublisherBatchDisable = (data: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/publisher/batch/disable',
    data,
  };
};

export const bossBookPublisherUpdate = (data: {
  id: number;
  publisherName: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/publisher/update',
    data,
  };
};

export const bossBookPublisherCreate = (data: {
  publisherName: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/publisher/create',
    data,
  };
};

export const bossBookPublisherSelectInput = (data: {
  searchKey?: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/publisher/select/input',
    data,
  };
};

export const bossBookPublisherSelectInputAll = (data: {
  searchKey?: string;
}): YTRequest<CommonSelectEnumString[]> => {
  return {
    url: '/boss/book/publisher/select/input/all',
    data,
  };
};
