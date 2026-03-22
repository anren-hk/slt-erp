import type { YTRequest } from '@slt/net';
import { net } from '@slt/net';
import { useCallback } from 'react';
import type { CommonRecord } from '@slt/base-utils';
import type { ToastVO } from '@slt/services';
import { useRequest } from 'ahooks';

interface UseTableRequestOptions<T> {
  transformTableData?: (data: CommonRecord) => T;
}

/**
 * 处理分页查询时，如果当前页数大于总页数，则自动请求最后一页数据
 */
export const useTableRequest = <T extends CommonRecord, U extends CommonRecord>(
  options?: UseTableRequestOptions<T>,
) => {
  const { runAsync } = useRequest((req: YTRequest<T>) => net.fetch(req));

  const requestData = useCallback(
    async (
      url: string,
      params: U,
      project?: string,
    ): Promise<
      | {
          currentPage: number;
          totalPages: number;
          totalRecords: number;
          pageData: T[];
          allData: CommonRecord;
          toastVOList?: ToastVO[];
        }
      | undefined
    > => {
      const res = await runAsync({
        url,
        data: params,
        project,
      } as YTRequest<T>);

      if (res.data) {
        const data = options?.transformTableData
          ? options.transformTableData(res.data)
          : res.data;

        // 有pageVO取pageVO
        const {
          page,
          totalPage,
          total,
          list = [],
        } = ((data?.pageVO ? data.pageVO : data) ?? {}) as {
          page: number;
          totalPage: number;
          total: number;
          list: T[];
        };

        if (page && totalPage && page > totalPage) {
          const newParams = { ...params, page: totalPage };

          return requestData(url, newParams, project);
        }

        return {
          currentPage: page,
          totalPages: totalPage,
          totalRecords: total,
          pageData: list,
          allData: res.data,
        };
      }
    },
    [options, runAsync],
  );

  return { requestData };
};
