import type { CommonRecord } from '@slt/base-utils';
import type { YTRequest } from '@slt/net';
import type { ApproveOperateParams, BooksVO } from './books.type';

export const bossBookErpPageListUrl = '/boss/books/erp/page/list';

export const bossBooksBackendPageListUrl = '/basic/books/backend/page/list';

export const bossBooksAddOrUpdate = (
  data: CommonRecord,
): YTRequest<boolean | { code?: number; booksVOList: CommonRecord[] }> => {
  return { url: '/boss/books/add/or/update', data };
};

export const bossBooksQueryById = (data: {
  id: string;
}): YTRequest<BooksVO> => {
  return { url: '/boss/books/query/by/id', data };
};

/**
 * 图书标品 审核
 */
export const bossBooksChangeApproveOperate = (
  data: ApproveOperateParams,
): YTRequest<CommonRecord> => {
  return { url: '/boss/books/change/approve/operate', data };
};

/**
 * 图书标品 批量审核
 */
export const bossBooksChangeApproveOperateBatch = (data: {
  bookIds?: string[];
  status?: number;
  auditReason?: string;
}): YTRequest<CommonRecord> => {
  return { url: '/boss/books/change/approve/operate/batch', data };
};

export const bossBooksSearchFromGoodsBooksList = (data: {
  keyWord: string;
}): YTRequest<BooksVO[]> => {
  return { url: '/boss/books/search/from/goods/books/list', data };
};

/**
 * 通过reviewBookId查询审核中的单条数据
 */
export const bossBooksReviewQueryByReviewId = (data: {
  id: string;
}): YTRequest<CommonRecord> => {
  return { url: '/boss/books/query/review/books/by/review/id', data };
};

export const bossBooksCheckIsbn = (data: {
  isbn: string;
  booksId?: string;
}): YTRequest<CommonRecord> => {
  return { url: '/boss/books/isbn/check', data };
};

export const bossBooksQueryByIsbn = (data: {
  isbn: string;
}): YTRequest<BooksVO> => {
  return { url: '/boss/books/query/by/isbn', data };
};

export const basicGoodsCategoryQuery = (data: {
  page: number;
  pageSize: number;
  categoryName: string;
  selfAndSubSearchId: string;
  enable: boolean;
}): YTRequest<CommonRecord> => {
  return { url: '/boss/goods/category/level/one/query', data };
};
