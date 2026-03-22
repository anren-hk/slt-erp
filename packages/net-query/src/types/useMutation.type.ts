import type { FetchOptions } from '@slt/net';
import type {
  DefaultError,
  UseMutationOptions as RQUseMutationOptions,
} from '@tanstack/react-query';
import type {
  DeriveDTOFromReq,
  DeriveParamListTypeFromReq,
  DeriveParamsTypeFromReq,
  NetQueryDataType,
  ReqFunc,
} from './common';

type MutationOptions<Req extends ReqFunc | null> = Omit<
  RQUseMutationOptions<
    NetQueryDataType<DeriveDTOFromReq<Req>>,
    DefaultError,
    DeriveParamsTypeFromReq<Req>
  >,
  | 'mutationKey'
  | 'mutationFn'
  | 'onSuccess'
  | 'onMutate'
  | 'onSettled'
  | 'onError'
> & {
  /** 请求成功回调 */
  onSuccess: (
    data: NetQueryDataType<DeriveDTOFromReq<Req>>,
    params: DeriveParamsTypeFromReq<Req>,
  ) => Promise<void> | void;
  /** 请求触发回调 */
  onMutate?: (params: DeriveParamsTypeFromReq<Req>) => Promise<void> | void;
  /** 请求完成回调（无论成功或失败） */
  onSettled?: (
    data: NetQueryDataType<DeriveDTOFromReq<Req>> | undefined,
    params: DeriveParamsTypeFromReq<Req>,
    error: Error | null,
  ) => Promise<void> | void;
  /** 请求失败回调 */
  onError?: (
    error: Error,
    params: DeriveParamsTypeFromReq<Req>,
  ) => Promise<void> | void;
};

export type UseMutationOptions<Req extends ReqFunc | null> = {
  /** `useMutation`的请求选项 */
  mutationOptions?: MutationOptions<Req>;
  /** `INetworking`的请求选项 */
  fetchOptions?: FetchOptions;
};

export type UseMutationReturnType<Req extends ReqFunc | null> = {
  /** 最后一次请求成功时返回的数据 */
  data: NetQueryDataType<DeriveDTOFromReq<Req>> | undefined;
  /** 请求是否正在进行中 */
  isMutating: boolean;
  /** 执行请求 */
  mutate: (
    ...params: DeriveParamListTypeFromReq<Req>
  ) => Promise<NetQueryDataType<DeriveDTOFromReq<Req>>>;
};
