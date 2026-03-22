import type { INetworking } from '@slt/net';
import { createContext } from 'react';
import type { Store } from 'redux';
import type { GetFileUploadInfoParam } from './api';
import type { UploadFile } from './UploadFile';
import type { ILogger } from './loggerWeb';

type CommonResponse<T> = {
  success: boolean;
  msg?: string;
  data?: T;
};

export type OSSMetadataResponse = CommonResponse<OSSMetadata>;

export type AddFolderResponse = CommonResponse<string>;

export type OSSCallback = {
  /** After a file is uploaded successfully, the OSS sends a callback request to this URL. */
  url: string;
  /** The host header value for initiating callback requests. */
  host?: string | undefined;
  /** The value of the request body when a callback is initiated, for example, key=$(key)&etag=$(etag)&my_var=$(x:my_var). */
  body: string;
  /** The Content-Type of the callback requests initiatiated, It supports application/x-www-form-urlencoded and application/json, and the former is the default value. */
  contentType?: string | undefined;
  customValue?: object | undefined;
  /** extra headers, detail see RFC 2616 */
  headers?: object | undefined;
};

export type OSSMetadata = {
  /** 从STS服务获取的安全令牌（SecurityToken） */
  token: string;
  /** Bucket所在地域 */
  region: string;
  /** Bucket名称 */
  bucket: string;
  /** 阿里云账号、RAM用户或者临时访问凭证STS的AccessKey ID */
  accessKeyId: string;
  /** 阿里云账号、RAM用户或者临时访问凭证STS的AccessKey Secret */
  accessKeySecret: string;
  /** OSS 上传地址 */
  ossPath: string;
  /** 资源 Code */
  resCode?: string;
  /** OSS 回调对象 */
  callback?: OSSCallback;
  /** 上传时需要携带的 headers */
  headers?: object | undefined;
  /** 上传成功后的 url */
  url?: string;
  /**
   * 上传文件完成后cdn链接替换
   */
  cdnHost?: string;
  /**
   * 上传文件路径需要在当前文件夹路径之下
   */
  uploadDir?: string;
};

/**
 * 待上传文件的树形结构 Item
 */
export interface UploadFolderTreeItem {
  /**
   * 父节点
   */
  parent?: UploadFolderTreeItem | null;
  /**
   * 子节点
   */
  children?: Array<UploadFolderTreeItem>;
  /**
   * 路径
   */
  path: string;
  /**
   * 名称
   */
  name: string;
  /**
   * 资源码
   */
  resCode?: string;
}

export enum UploadFileTaskStatus {
  /**
   * 任务等待中
   */
  Pending = 'Pending',
  /**
   * 任务上传中
   */
  Uploading = 'Uploading',
  /**
   * 任务已取消
   */
  Canceled = 'Canceled',
  /**
   * 任务已完成
   */
  Finished = 'Finished',
}

export interface UploadFileTask {
  /**
   * 任务 ID
   */
  taskId: number;
  /**
   * 文件夹树，在上传文件夹时会用到
   */
  folderTree: UploadFolderTreeItem[];
  /**
   * 上传队列
   */
  uploadingQueue: UploadFile[];
  /**
   * 任务状态
   */
  taskStatus: UploadFileTaskStatus;
  /**
   * 当前正在执行上传的资源的 index
   */
  currentIndexOfUploadingResItem: number;
  /**
   * 本次上传任务所属文件夹 code
   */
  rootDirResCode?: string;
}

export enum UploadFinishStatus {
  AllSucceed = 'AllSucceed',
  AllFailed = 'AllFailed',
  PartiallyFailed = 'PartiallyFailed',
}

/**
 * 上传失败回调错误码
 */
export enum UploadFailErrorCode {
  /** 获取 OSS 配置失败 */
  GetOSSConfigFailed = 'GetOSSConfigFailed',
  /** 获取 OSS 配置失败，但是有 response，且没有抛异常 */
  GetOSSConfigFailedWithoutException = 'GetOSSConfigFailedWithoutException',
  /** OSS 上传完成状态不等于 200 */
  OSSUploadFinishStatusNotEqualTo200 = 'OSSUploadFinishStatusNotEqualTo200',
  /** OSS 上传失败 */
  OSSUploadFailed = 'OSSUploadFailed',
  /** 超时 */
  Timeout = 'Timeout',
  /** 被取消 */
  Canceled = 'Canceled',
  /** 取消上传失败 */
  CancelFailed = 'CancelFailed',
  /** 暂停上传失败 */
  PauseFailed = 'PauseFailed',
  /** 恢复上传失败 */
  ResumeFailed = 'ResumeFailed',
}

export type UploadFailResponse = {
  error: string;
  /** 准备阶段错误，包括解析图片尺寸、获取 OSS 所需元数据 */
  prepareStageError?: boolean;
  /** OSS 上传错误 */
  ossUploadError?: boolean;
  /** 超时 */
  timeout?: boolean;
  /** 被取消 */
  canceled?: boolean;
  /** 暂停上传 */
  pause?: boolean;
  /** 恢复上传 */
  resume?: boolean;
  /** 错误码 */
  errorCode?: UploadFailErrorCode;
};

export interface OSSFileUploadItem {
  name: string;
  ossPath: string;
  resType: number;
  extra: string;
  url: string;
}

export type UploadSuccessResponse = {
  fileUrl: string;
  uploadFile?: UploadFile;
  ossMetadata?: OSSMetadata;
  imgDimension?: {
    width: number;
    height: number;
  };
};

export interface IUploadManagerOptions {
  /**
   * Logger 实例
   */
  logger?: ILogger;
  /**
   * 上传失败的 errorCode，如云协同主项目 YXT_UPLOAD_ERROR_EVENT，需要根据实际的业务场景进行设置
   * @example 上传失败的场景可分为
   * 1.获取 OSS 配置失败
   * 2.阿里云 OSS 上传失败
   */
  uploadErrorEventCode?: string;
}

export interface UploadManagerSettings {
  /** 失败后是否需要重试，默认不需要 */
  retryIfNeeded?: boolean;
  /** 是否需要统计网速，默认不需要 */
  networkSpeedIfNeeded?: boolean;
  /** 断网重连后是否需要断点续传，默认不需要 */
  resumeUploadAfterNetworkResume?: boolean;
  /** 是否强制分片上传，默认根据文件大小是否大于 1 M 决策是否开启分片上传 */
  forceMultipartUpload?: boolean;
  /** 是否支持手动暂停和恢复上传 */
  supportManualPauseAndResume?: boolean;
  isRetainOriginalFileName?: boolean;
}

export type UploadParam = {
  /**
   * 上传文件
   */
  file: UploadFile;
  /**
   * OSS 数据源
   */
  ossDataSource: IUploadDataSource;
  /**
   * 通用获取sts文件上传信息所需参数
   */
  getUploadInfoParam?: GetFileUploadInfoParam;
  /**
   * 上传配置
   */
  settings?: UploadManagerSettings;
  /**
   * 上传进度回调
   * @param progress 上传进度，范围 0 - 1
   */
  progressCallback?: (progress: number) => void;
  /**
   * 上传失败回调
   * @param response UploadFailResponse
   */
  failCallback?: (response: UploadFailResponse) => void;
  /**
   * 上传成功回调
   * @param response UploadSuccessResponse
   * @returns
   */
  successCallback?: (response: UploadSuccessResponse) => void;
  /**
   * 网速回调
   * @param networkSpeed 网速，单位：字节/秒
   * @returns
   */
  networkSpeedCallback?: (networkSpeed: number) => void;
  /**
   * 断网恢复后重新开始上传回调
   * @param uid 文件唯一标识
   */
  resumeUploadCallback?: (uid: string) => void;

  resumeUpload?: boolean;
};

/**
 * 上传管理器-接口
 */
export interface IUploadManager {
  /**
   * 上传文件
   * @param {Object} param - 上传所需参数
   */
  upload(param: UploadParam): Promise<void>;

  /**
   * 绑定回调
   */
  bindCallback(param: {
    uid: string;
    callBack: {
      progressCallback?: (progress: number) => void;
      failCallback?: (response: UploadFailResponse) => void;
      successCallback?: (response: UploadSuccessResponse) => void;
      networkSpeedCallback?: (networkSpeed: number) => void;
    };
  }): void;

  /**
   * 取消上传
   * @param {Object} param - 取消上传所需参数
   */
  cancelUpload(param: {
    /**
     * 文件唯一标识
     */
    uid: string;
  }): void;

  /**
   * 暂停上传
   * @param {Object} param - 暂停上传所需参数
   */
  pauseUpload(param: {
    /**
     * 文件唯一标识
     */
    uid: string;
  }): Promise<void>;

  /**
   * 恢复上传
   * @param {Object} param - 恢复上传所需参数
   */
  resumeUpload(param: {
    /**
     * 文件唯一标识
     */
    uid: string;
  }): Promise<void>;

  /**
   * 网络恢复后触发上传
   */
  resumeUploadAfterNetworkResume(): Promise<void>;
}

export interface YTUploadContextValue {
  /**
   * Logger 实例
   */
  logger?: ILogger;
  /**
   * 上传失败的 errorCode，如云协同主项目 YXT_UPLOAD_ERROR_EVENT，需要根据实际的业务场景进行设置
   * @example 上传失败的场景可分为
   * 1.获取 OSS 配置失败
   * 2.阿里云 OSS 上传失败
   */
  uploadErrorEventCode?: string;
  /**
   * 用户 ID
   */
  userId?: number;
  /**
   * 网络请求实例
   */
  net?: INetworking;
  /**
   * Redux Store 实例，如果需要支持后台上传，则必传
   */
  store?: Store;
  /**
   * 网络层 baseUrl，用于通用上传 token 接口，默认情况下可不传，只有 Env 实例化的时候传入的 privateBaseHost 和上传场景中的通用sts文件上传信息接口的 host 不一致时才需要传入
   */
  baseUrl?: string;
  /**
   * 上传管理器实例，通过 new UploadManager() 进行实例化
   * 每个 <YTUpload /> 会优先判断 props 上是否有 manager，如果没有则会使用 context 上的 manager，如果 context 上也没有则会实例化一个新的 manager
   */
  manager?: IUploadManager;
}

export const YTUploadContext = createContext<YTUploadContextValue>({});

export interface YTUploadAddFolderDelegate {
  /**
   * 创建文件夹
   */
  addFolder?: (param: {
    /**
     * 要创建的文件夹名称
     */
    folderName: string;
    /**
     * 要创建的文件夹所属父级 ID
     */
    parentFolderId?: string;
  }) => Promise<AddFolderResponse>;

  /**
   * 返回唯一标识
   * @returns 唯一标识
   */
  getDelegateKey: () => string;
}

export interface IUploadDataSource {
  /**
   * 获取 OSS 元数据
   */
  getOSSMetadata: (param: {
    /**
     * 文件
     */
    file: UploadFile;
    /**
     * 获取文件上传信息接口所需参数
     */
    getUploadInfoParam?: GetFileUploadInfoParam;
    /**
     * 图片宽度
     */
    imageDimension?: { width: number; height: number };
    /**
     * 文件所属目录 code
     */
    dirResCode?: string;
  }) => Promise<OSSMetadataResponse>;

  /**
   * 返回数据源的唯一标识
   * @returns 数据源的唯一标识
   */
  getDataSourceKey: () => string;
}
