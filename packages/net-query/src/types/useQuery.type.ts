import type { FetchOptions } from '@slt/net';
import type {
  QueryKey,
  RefetchOptions,
  UseQueryOptions as RQUseQueryOptions,
} from '@tanstack/react-query';
import type { NetQueryDataType } from './common';

export type UseQueryOptions<DTO> = {
  /** `useQuery`的请求选项 */
  queryOptions?: Omit<
    RQUseQueryOptions<NetQueryDataType<DTO>>,
    'queryKey' | 'queryFn'
  >;
  /** `INetworking`的请求选项 */
  fetchOptions?: FetchOptions;
} & (
  | {
      /** 不使用缓存，每次都会发起全新的请求，即使参数完全一致（默认`false`） */
      noCache?: true;
      /** 在参数相同的情况下，数据不会过期，多用于数据不常更新的场景（如省市区的级联数据、对接平台列表等，默认`false`） */
      noExpiration?: false | undefined;
    }
  | {
      noExpiration?: true;
      noCache?: false | undefined;
    }
);

export type UseQueryReturnType<DTO> = NetQueryDataType<DTO> & {
  response: NetQueryDataType<DTO> | undefined;
  /** 请求是否正在进行中 */
  isLoading: boolean;
  /** 是否是首次请求 */
  isFirstLoading: boolean;
  /** 当前请求的key，可结合`queryClient`用于刷新等操作 */
  queryKey: QueryKey;
  /** 基于当前传入`useQuery`的参数，手动触发重新请求，更新data的同时也能直接拿到返回值 */
  reload: (options?: RefetchOptions) => Promise<NetQueryDataType<DTO>>;
};
