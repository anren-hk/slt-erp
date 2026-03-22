import type { AxiosRequestConfig } from 'axios';

export interface YTResponse<DTO> {
  message: string;
  code: number;
  success: boolean;
  hideErrorTips?: boolean;
  data?: DTO;
}

export type YTRequest<DTO> = {
  url: string;
  baseUrl?: string;
  data?: Record<string, unknown> | any[] | FormData;
  method?: 'post' | 'POST' | 'get' | 'GET';
  headers?: AxiosRequestConfig['headers'];
  timeout?: number;
  hideErrorTips?: boolean;
};

export interface FetchOptions<DTO = unknown> {
  /**
   * 是否 trim 请求参数中的字符串，默认 true。
   */
  trim?: boolean;

  /**
   * 是否过滤请求数据中的null、undefined、空字符串，默认true
   */
  clean?: boolean;
}

export interface INetworking {
  fetch<DTO>(
    request: YTRequest<DTO>,
    options?: FetchOptions<DTO>,
  ): Promise<YTResponse<DTO>>;

  addListener(listener: {
    onRequest?:
      | ((params: {
          request: YTRequest<unknown>;
          options?: FetchOptions;
        }) => void)
      | undefined;
    onResponse?:
      | ((params: {
          request: YTRequest<unknown>;
          options?: FetchOptions;
          response: YTResponse<unknown>;
        }) => void)
      | undefined;
  }): string;

  removeListener(id: string): void;

  setRequestInterceptor(
    reqInterceptor: (req: YTRequest<unknown>) => YTRequest<unknown>,
  ): void;
}
