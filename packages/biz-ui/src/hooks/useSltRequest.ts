import type { FetchOptions, YTRequest } from '@slt/net';
import { useRequest } from 'ahooks';
import type { Options, Plugin } from 'ahooks/lib/useRequest/src/types';
import { useAppContext } from '@slt/base-ui';
import { useCallback, useMemo } from 'react';
import { isNil } from 'lodash-es';

/**
 * @name 基于useRequest封装的请求库hook方法
 * - 可直接传入api-slt的YTRequest对象，也可以传入一个函数，函数返回YTRequest对象。
 * - 支持@yunti-private/net的FetchOptions配置
 */
export const useSltRequest = <TData, TParams extends any[]>(
  req: YTRequest<TData> | ((...requestData: TParams) => YTRequest<TData>),
  /** 额外的options，包含ytOptions和useRequest的options配置参数，以及useRequest支持的plugins配置参数 */
  config?: {
    /** 内部封装实现的fetch options参数 */
    ytOptions?: FetchOptions<TData> | undefined;
    /** useRequest自身支持的options参数，用法参考ahooks文档 */
    options?: Options<TData, TParams>;
    /** useRequest自身支持的plugins参数，用法参考ahooks文档 */
    plugins?: Plugin<TData, TParams>[];
  },
) => {
  const { ytOptions, options, plugins } = config ?? {};

  const { net } = useAppContext();

  const fetchFn = useCallback(
    async (...params: TParams) => {
      let request: YTRequest<TData>;
      if (typeof req === 'function') {
        request = req(...params);
      } else {
        request = req;
      }

      const { data, success } = await net.fetch(request, ytOptions);
      return data!;
    },
    [net, req, ytOptions],
  );

  const result = useRequest<TData, TParams>(fetchFn, options, plugins);

  return useMemo(() => result, [result]);
};
