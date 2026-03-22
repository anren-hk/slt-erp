import type { DefaultError } from '@tanstack/react-query';
import { useMutation } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useNetQueryContext } from '../contexts';
import type {
  DeriveDTOFromReq,
  DeriveParamListTypeFromReq,
  DeriveParamsTypeFromReq,
  NetQueryDataType,
  ReqFunc,
} from '../types/common';
import type {
  UseMutationOptions,
  UseMutationReturnType,
} from '../types/useMutation.type';

/**
 * - 基于`react-query`封装，用于处理数据修改操作（如创建、更新、删除等）
 * - 用于声明一个手动调用的、希望直接拿到返回值的接口
 * - 该hook不依赖外部参数，仅用于手动传参调用
 * - `mutate`方法若需重命名，请尽量遵循"mutate+方法名"的规范，如`mutateAddUser`
 *
 * @author anye
 * @see https://tanstack.com/query/latest/docs/framework/react/reference/useMutation
 */
const useMutationHook = <Req extends ReqFunc | null>(
  req: Req,
  options?: UseMutationOptions<Req>,
): UseMutationReturnType<Req> => {
  const { fetchOptions, mutationOptions } =
    /**
     * 为避免无意义重渲染或循环调用，解构须知：
     * 1. 若解构的数据为Primitive类型（number, string, boolean, undefined, null等），可以提供默认值
     * 2. 如果非Primitive类型（object, array等），请勿提供默认值，而是在使用的时候处理默认情况，如`myObj ?? {}`
     */
    options ?? {};
  const { onSuccess, onMutate, onSettled, onError, ...restMutationOptions } =
    mutationOptions ?? {};

  const { fetchData } = useNetQueryContext();

  const mutationFn = useCallback(
    async (
      params: DeriveParamsTypeFromReq<Req>,
    ): Promise<NetQueryDataType<DeriveDTOFromReq<Req>>> => {
      const request = req?.(params) || null;
      return await fetchData(request, fetchOptions);
    },
    [fetchData, fetchOptions, req],
  );

  const { data, isPending, mutateAsync } = useMutation<
    NetQueryDataType<DeriveDTOFromReq<Req>>,
    DefaultError,
    DeriveParamsTypeFromReq<Req>
  >({
    ...restMutationOptions,
    mutationFn,
    onSuccess: async (data, params) => {
      await onSuccess?.(data, params);
    },
    onMutate: async (params) => {
      await onMutate?.(params);
    },
    onSettled: async (data, error, params) => {
      await onSettled?.(data, params, error);
    },
    onError: async (error, params) => {
      await onError?.(error, params);
    },
  });

  const mutate = useCallback(
    (
      ...params: DeriveParamListTypeFromReq<Req>
    ): Promise<NetQueryDataType<DeriveDTOFromReq<Req>>> => {
      return mutateAsync(params[0]);
    },
    [mutateAsync],
  );

  return { data, isMutating: isPending, mutate };
};

export { useMutationHook as useMutation };
