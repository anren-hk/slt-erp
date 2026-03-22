/* eslint-disable @typescript-eslint/no-magic-numbers */
import type { FetchOptions, YTRequest, YTResponse } from '@slt/net';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ReqFunc<DTO = any, ParamsType extends Array<any> = Array<any>> = (
  ...params: ParamsType
) => YTRequest<DTO>;

export type NetQueryContext = {
  fetchData: <DTO>(
    request: YTRequest<DTO> | null,
    fetchOptions?: FetchOptions,
  ) => Promise<YTResponse<DTO>>;
};

export type NetQueryDataType<DTO> = {
  /** 请求的返回值 */
  data?: DTO;
  /** 是否请求成功 */
  success: boolean;
  /** 失败错误码 */
  code?: number;
  /** 错误信息 */
  message?: string;
};

export type DeriveDTOFromReq<Req> =
  Req extends ReqFunc<infer DTO> ? DTO : never;

/** 获取参数 */
export type DeriveParamsTypeFromReq<Req> = Req extends ReqFunc
  ? Parameters<Req>[0]
  : never;

/** 获取参数列表 */
export type DeriveParamListTypeFromReq<Req> = Parameters<
  Req extends ReqFunc ? Req : never
>;

export type DefaultParamsType = Record<string, unknown>;
