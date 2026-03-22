import type { CommonRecord } from '@slt/base-utils';
import type { YTRequest } from '@slt/net';

export enum BasicBooksDeleteSourceType {
  ERP系统 = 1,
  运用后台系 = 2,
}

/*
 *
 * 删除图书标品
 */
export const basicBooksDeleteById = (data: {
  id: string;
  source: BasicBooksDeleteSourceType;
}): YTRequest<boolean> => {
  return {
    url: `/basic/books/delete/by/id`,
    data,
  };
};

/**
 * 批量删除图书标品
 */
export const basicBooksDeleteByIdList = (data: {
  ids: string;
  source: BasicBooksDeleteSourceType;
}): YTRequest<boolean> => {
  return {
    url: `/basic/books/delete/by/id/list`,
    data,
  };
};
/**
 * 根据图书ID查询商品引用数量
 */
export const basicBooksQueryGoodsReferenceCountByBooksId = (data: {
  id: string;
}): YTRequest<number> => {
  return {
    url: `/basic/books/query/goods/reference/count/by/books/id`,
    data,
  };
};
