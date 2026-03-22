import type { YTRequest } from '@slt/net';

export const bossBookLanguagePageQueryUrl = '/boss/book/language/page/query';

export const bossBookLanguageBatchEnable = (data: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/language/batch/enable',
    data,
  };
};

export const bossBookLanguageBatchDisable = (data: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/language/batch/disable',
    data,
  };
};

export const bossBookLanguageBatchDelete = (data: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/language/batch/delete',
    data,
  };
};

export const bossBookLanguageDelete = (data: {
  id: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/language/delete',
    data,
  };
};

export const bossBookLanguageUpdate = (data: {
  id: number;
  languageName: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/language/update',
    data,
  };
};

export const bossBookLanguageCreate = (data: {
  languageName: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/language/create',
    data,
  };
};

export const bossBookLanguageSelectInput = (data: {
  searchKey?: string;
}): YTRequest<any> => {
  return {
    url: '/boss/book/language/select/input',
    data,
  };
};
