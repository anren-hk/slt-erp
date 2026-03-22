import type { YTRequest } from '@slt/net';

export const basicBookBindingBatchDelete = (data: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/basic/book/binding/batch/delete',
    data,
  };
};

export const basicBookBindingDelete = (data: {
  id: string;
}): YTRequest<any> => {
  return {
    url: '/basic/book/binding/delete',
    data,
  };
};

export const basicBookFormatBatchDelete = (data: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/basic/book/format/batch/delete',
    data,
  };
};

export const basicBookFormatDelete = (data: { id: string }): YTRequest<any> => {
  return {
    url: '/basic/book/format/delete',
    data,
  };
};

export const basicBookLanguageBatchDelete = (data: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/basic/book/language/batch/delete',
    data,
  };
};

export const basicBookLanguageDelete = (data: {
  id: string;
}): YTRequest<any> => {
  return {
    url: '/basic/book/language/delete',
    data,
  };
};

export const basicBookPaperBatchDelete = (data: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/basic/book/paper/batch/delete',
    data,
  };
};

export const basicBookPaperDelete = (data: { id: string }): YTRequest<any> => {
  return {
    url: '/basic/book/paper/delete',
    data,
  };
};

export const basicBookPublisherBatchDelete = (data: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/basic/book/publisher/batch/delete',
    data,
  };
};

export const basicBookPublisherDelete = (data: {
  id: string;
}): YTRequest<any> => {
  return {
    url: '/basic/book/publisher/delete',
    data,
  };
};
