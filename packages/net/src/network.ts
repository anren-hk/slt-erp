import type { AxiosRequestConfig } from 'axios';
import { isNil, omitBy } from 'lodash-es';
import instance from './instance';
import type { FetchOptions, INetworking, YTRequest, YTResponse } from './type';
import { utils } from './utils';

const { post, get } = instance;

type Listener = {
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
};

type RequestInterceptor = (req: YTRequest<unknown>) => YTRequest<unknown>;

export class Network implements INetworking {
  private listenerObject: { [key in string]: Listener } = {};
  private reqInterceptor?: RequestInterceptor;
  private unfinishedRequests = new Map<string, string>();
  private pendingDuplicatedResolves = new Map<
    string,
    ((value: YTResponse<unknown> | PromiseLike<YTResponse<unknown>>) => void)[]
  >();

  public fetch = async <DTO>(
    req: YTRequest<DTO>,
    options?: FetchOptions,
  ): Promise<YTResponse<DTO>> => {
    const listeners = Object.values(this.listenerObject);
    const request = this.reqInterceptor?.(req) ?? req;

    const { clean = true } = options ?? {};
    const cleanedRequest = clean
      ? this.cleanRequest(request, options)
      : request;
    const {
      url: uri,
      method = 'post',
      data,
      baseUrl: baseUrlFromRequest,
      headers,
      timeout,
      hideErrorTips,
    } = cleanedRequest;
    let baseUrl = baseUrlFromRequest ?? utils.getBaseUrl();

    if (!baseUrl) {
      baseUrl = '/api';
    }

    const url = `${baseUrl}${uri}`;

    switch (method) {
      case 'get':
      case 'GET': {
        listeners.forEach((listener) =>
          listener.onRequest?.({ request: cleanedRequest, options }),
        );

        const response = await this.get<DTO>(url, {
          params: data,
          headers,
          timeout,
        });

        response.hideErrorTips = hideErrorTips;

        listeners.forEach((listener) =>
          listener.onResponse?.({
            request: cleanedRequest,
            options,
            response,
          }),
        );

        return response;
      }
      case 'post':
      case 'POST':
      default: {
        listeners.forEach((listener) =>
          listener.onRequest?.({ request: cleanedRequest, options }),
        );

        const response = await this.post<DTO>(url, data, {
          headers,
          timeout,
        });

        response.hideErrorTips = hideErrorTips;

        listeners.forEach((listener) =>
          listener.onResponse?.({
            request: cleanedRequest,
            options,
            response,
          }),
        );

        return response;
      }
    }
  };

  public addListener(listener: {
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
  }): string {
    const id = `${Date.now()}`;
    this.listenerObject[id] = listener;
    return id;
  }

  public removeListener(id: string): void {
    if (Object.keys(this.listenerObject).includes(id)) {
      delete this.listenerObject[id];
    }
  }

  public setRequestInterceptor(
    reqInterceptor: (req: YTRequest<unknown>) => YTRequest<unknown>,
  ): void {
    this.reqInterceptor = reqInterceptor;
  }

  private async get<DTO>(
    url: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    config?: AxiosRequestConfig<any> | undefined,
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
  ): Promise<YTResponse<DTO>> {
    return new Promise((resolve) => {
      const { shouldRequest, key } = this.addUnfinished(url, resolve);
      if (shouldRequest) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        get<any, YTResponse<DTO>>(url, config).then((response) => {
          resolve(response);

          // 使用同一个结果resolve重复的网络请求，并清空
          const resolves = this.pendingDuplicatedResolves.get(key) ?? [];
          resolves.forEach((r) => r(response));
          this.pendingDuplicatedResolves.delete(key);

          this.removeFinished(key);
        });
      } else {
        this.warnDuplicated(key);
      }
    });
  }

  private async post<DTO>(
    url: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: any,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    config?: AxiosRequestConfig<any> | undefined,
  ): Promise<YTResponse<DTO>> {
    return new Promise((resolve) => {
      const { shouldRequest, key } = this.addUnfinished<DTO>(
        url,
        resolve,
        data,
      );
      if (shouldRequest) {
        post<unknown, YTResponse<DTO>>(url, data, config).then((response) => {
          resolve(response);

          // 使用同一个结果resolve重复的网络请求，并清空
          const resolves = this.pendingDuplicatedResolves.get(key) ?? [];
          resolves.forEach((r) => r(response));
          this.pendingDuplicatedResolves.delete(key);

          this.removeFinished(key);
        });
      } else {
        this.warnDuplicated(key);
      }
    });
  }

  private warnDuplicated(key: string) {
    console.warn(
      `网络请求重复发起，已自动忽略重复请求。\n请检查代码做防重。\n重复接口：${key}`,
    );
  }

  private addUnfinished<DTO>(
    url: string,
    resolve: (value: YTResponse<DTO> | PromiseLike<YTResponse<DTO>>) => void,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data?: any,
  ): { shouldRequest: boolean; key: string } {
    const key = this.uniqueKey(url, data);

    if (this.unfinishedRequests.has(key)) {
      // 重复请求
      // 把resolve存起来，等第一个请求回来后一起调用
      const resolves = this.pendingDuplicatedResolves.get(key) ?? [];
      const newResolves = [
        ...resolves,
        resolve as (
          value: YTResponse<unknown> | PromiseLike<YTResponse<unknown>>,
        ) => void,
      ];
      this.pendingDuplicatedResolves.set(key, newResolves);

      return { shouldRequest: false, key };
    } else {
      this.unfinishedRequests.set(key, key);
      return { shouldRequest: true, key };
    }
  }

  private removeFinished(key: string) {
    this.unfinishedRequests.delete(key);
  }

  private uniqueKey(url: string, data?: any): string {
    return `${url} ${JSON.stringify(data)}`;
  }

  private cleanRequest = <DTO>(
    request: YTRequest<DTO>,
    options?: FetchOptions,
  ): YTRequest<DTO> => {
    const { data } = request;

    if (data instanceof FormData) {
      return request;
    } else {
      // omitBy仅处理了第一层属性的null和undefined
      const cleaned = omitBy(request, isNil);
      // 递归处理null和undefined
      // const cleaned = utils.omitNullRecursively(request);

      // 默认true
      const shouldTrim = options?.trim === undefined ? true : options?.trim;
      const trimmed = shouldTrim ? utils.deepTrim(cleaned) : cleaned;
      return trimmed as YTRequest<DTO>;
    }
  };
}
