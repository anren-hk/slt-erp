import type {
  FetchOptions,
  INetworking,
  YTRequest,
  YTResponse,
} from '@slt/net';
import type { DefaultOptions } from '@tanstack/react-query';
import { QueryClientProvider } from '@tanstack/react-query';
import type { PropsWithChildren } from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { commonFailureRes } from '../constants';
import { NetQueryContextProvider } from '../contexts';
import type { NetQueryContext } from '../types/common';
import { dealWithUnknownError, makeQueryClient } from '../utils';

type Props = {
  net: INetworking;
  options?: DefaultOptions;
};

/**
 * @description net-query所需provider，尽量包裹在App入口外层
 * @author anye
 * @date 2024-08-28
 */
export const NetQueryProvider = (props: PropsWithChildren<Props>) => {
  const { children, net, options } = props;

  const queryClientRef = useRef(makeQueryClient(options));

  const fetchData = useCallback(
    async <DTO,>(
      request: YTRequest<DTO> | null,
      fetchOptions?: FetchOptions,
    ): Promise<YTResponse<DTO>> => {
      if (!request) {
        return commonFailureRes;
      }

      let res: YTResponse<DTO>;

      try {
        res = await net.fetch<DTO>(request, fetchOptions);
      } catch (err) {
        res = {
          ...commonFailureRes,
          message: dealWithUnknownError(err),
        };
      }

      return res;
    },
    [net],
  );

  const contextValue = useMemo(
    (): NetQueryContext => ({ fetchData }),
    [fetchData],
  );

  return (
    <QueryClientProvider client={queryClientRef.current}>
      <NetQueryContextProvider value={contextValue}>
        {children}
      </NetQueryContextProvider>
    </QueryClientProvider>
  );
};
