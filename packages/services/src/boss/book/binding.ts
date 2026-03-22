import type { YTRequest } from '@slt/net';

export const bossBookBindingPageQueryUrl = '/boss/book/binding/page/query';

export const bossBookBindingBatchEnable = (data: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/binding/batch/enable',
    data,
  };
};

export const bossBookBindingBatchDisable = (data: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/binding/batch/disable',
    data,
  };
};

export const bossBookBindingUpdate = (data: {
  id: number;
  bindingName: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/binding/update',
    data,
  };
};

export const bossBookBindingCreate = (data: {
  bindingName: string;
}): YTRequest<boolean> => {
  return {
    url: '/boss/book/binding/create',
    data,
  };
};

export const bossBookBindingSelectInput = (data: {
  searchKey?: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/binding/select/input',
    data,
  };
};
