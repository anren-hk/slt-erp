import type { YTRequest } from '@slt/net';

export const bossBookFormatPageQueryUrl = '/boss/book/format/page/query';

export const bossBookFormatBatchEnable = (data: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/format/batch/enable',
    data,
  };
};

export const bossBookFormatBatchDisable = (data: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/format/batch/disable',
    data,
  };
};

export const bossBookFormatUpdate = (data: {
  id: number;
  formatName: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/format/update',
    data,
  };
};

export const bossBookFormatCreate = (data: {
  formatName: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/format/create',
    data,
  };
};

export const bossBookFormatSelectInput = (data: {
  searchKey?: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/format/select/input',
    data,
  };
};
