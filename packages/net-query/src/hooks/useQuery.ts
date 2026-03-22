import type { YTRequest } from '@slt/net';
import type {
  QueryFunctionContext,
  RefetchOptions,
} from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { commonFailureRes } from '../constants';
import { useNetQueryContext } from '../contexts';
import type { NetQueryDataType } from '../types/common';
import type {
  UseQueryOptions,
  UseQueryReturnType,
} from '../types/useQuery.type';
import { makeQueryKey } from '../utils';

/**
 * - 基于`react-query`封装，用于常见数据请求的场景
 * - 用于声明一个可主动触发、返回请求数据的hook
 * - 该hook可依赖外部参数，会根据外部参数的变动重新请求
 *
 * @author anye
 * @see https://tanstack.com/query/latest/docs/framework/react/reference/useQuery
 */
const useQueryHook = <DTO>(
  req: YTRequest<DTO> | null,
  options?: UseQueryOptions<DTO>,
): UseQueryReturnType<DTO> => {
  const { noCache = false, noExpiration = false, fetchOptions, queryOptions } =
    /**
     * 为避免无意义重渲染或循环调用，解构须知：
     * 1. 若解构的数据为Primitive类型（number, string, boolean, undefined, null等），可以提供默认值
     * 2. 如果非Primitive类型（object, array等），请勿提供默认值，而是在使用的时候处理默认情况，如`myObj ?? {}`
     */
    options ?? {};

  const { fetchData } = useNetQueryContext();

  const requestQueryKey = useMemo(() => {
    return makeQueryKey(req);
  }, [req]);

  /** 若不需要缓存，则将数据标为立即失效 */
  const noCacheOptions = useMemo((): Partial<
    UseQueryOptions<DTO>['queryOptions']
  > => {
    if (noCache) {
      return {
        staleTime: 0,
        gcTime: 0,
      };
    }
    return {};
  }, [noCache]);

  /** 若需要数据持久化，则将数据标为不会失效 */
  const noExpirationOptions = useMemo((): Partial<
    UseQueryOptions<DTO>['queryOptions']
  > => {
    if (noExpiration) {
      return {
        staleTime: Infinity,
        gcTime: Infinity,
      };
    }
    return {};
  }, [noExpiration]);

  const queryFn = useCallback(
    async (context: QueryFunctionContext): Promise<NetQueryDataType<DTO>> => {
      const { queryKey } = context;
      return await fetchData(queryKey[1] as YTRequest<DTO>, fetchOptions);
    },
    [fetchData, fetchOptions],
  );

  const {
    data: response,
    isFetching,
    isLoading,
    refetch,
  } = useQuery<NetQueryDataType<DTO>>(
    /* 如无必要，请勿调整options参数顺序，或@anye进行讨论 */
    {
      queryKey: requestQueryKey,
      queryFn,
      enabled: !!req,
      ...queryOptions,
      ...noCacheOptions,
      ...noExpirationOptions,
    },
  );

  const reloadData = useCallback(
    async (options?: RefetchOptions): Promise<NetQueryDataType<DTO>> => {
      const { data } = await refetch(options);
      return data || commonFailureRes;
    },
    [refetch],
  );

  /* TODO: anye - 支持debounce */
  return {
    ...(response || commonFailureRes),
    response,
    isLoading: isFetching,
    isFirstLoading: isLoading,
    queryKey: requestQueryKey,
    reload: reloadData,
  };
};

export { useQueryHook as useQuery };
