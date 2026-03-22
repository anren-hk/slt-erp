import type { YTRequest } from '@slt/net';

export const bossBookPaperPageQueryUrl = '/boss/book/paper/page/query';

export const bossBookPaperBatchEnable = (data: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/paper/batch/enable',
    data,
  };
};

export const bossBookPaperBatchDisable = (data: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/paper/batch/disable',
    data,
  };
};

export const bossBookPaperUpdate = (data: {
  id: number;
  paperName: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/paper/update',
    data,
  };
};

export const bossBookPaperCreate = (data: {
  paperName: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/paper/create',
    data,
  };
};

export const bossBookPaperSelectInput = (data: {
  searchKey?: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/paper/select/input',
    data,
  };
};
