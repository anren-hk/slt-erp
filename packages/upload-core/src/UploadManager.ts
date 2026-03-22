import type { Checkpoint, NormalSuccessResponse } from 'ali-oss';
import OSS from 'ali-oss';
import { getImageDimension } from './getImageDimension';
import { isImageFile } from './isImageFile';
import type {
  IUploadManager,
  IUploadManagerOptions,
  OSSMetadata,
  UploadFailResponse,
  UploadManagerSettings,
  UploadParam,
  UploadSuccessResponse,
} from './types';
import { UploadFailErrorCode } from './types';
import type { UploadFile } from './UploadFile';
import { UploadStatus } from './UploadStatus';

/**
 * 上传阶段
 */
enum UploadStage {
  /**
   * 获取上传所需 sts 配置阶段
   */
  GetOSSMetaData = 'GetOSSMetaData',
  /**
   * 上传文件到 OSS 阶段
   */
  UploadFileToOSS = 'UploadFileToOSS',
}

interface BaseRestoreDataType {
  stage: UploadStage;
}

/**
 * 上传文件到 OSS 阶段缓存数据
 */
interface UploadFileToOSSStageRestoreDataType extends BaseRestoreDataType {
  file: UploadFile;
  data: OSSMetadata;
  settings?: UploadManagerSettings;
}

/**
 * 获取上传所需 sts 配置阶段缓存数据
 */
interface GetOSSMetaDataStageRestoreDataType extends BaseRestoreDataType {
  param: UploadParam;
}

/**
 * 重新上传所需数据
 */
interface ResumeUploadDTO {
  /**
   * 上传阶段
   */
  stage: UploadStage;
  /**
   * 获取上传所需 sts 配置阶段对应数据
   */
  [UploadStage.GetOSSMetaData]?: GetOSSMetaDataStageRestoreDataType;
  /**
   * 上传文件到 OSS 阶段对应数据
   */
  [UploadStage.UploadFileToOSS]?: UploadFileToOSSStageRestoreDataType;
}

const oneThousand = 1000;
const sixtySeconds = 60;
const twoToTenthPower = 1024;
/**
 * 上传超时时间
 */
const uploadTimeout = oneThousand * sixtySeconds;
/**
 * 十秒
 */
const tenSeconds = 10000;
/**
 * 一秒
 */
const oneSecond = 1000;

/**
 * 上传重试次数 - 3
 */
const retryUploadCount = 3;

const uploadErrorMsg = '上传失败，请稍后重试';
const uploadTimeoutErrorMsg = '上传超时';
const uploadCanceledMsg = '上传被取消';
/** 分片上传策略下并发上传个数 */
const parallelCount = 4;
/** 分片大小 */
const partSize = twoToTenthPower * twoToTenthPower;

/**
 * 上传成功 Code
 */
const uploadSuccessCode = 200;

/**
 * @author chenfeng
 * @date 2023/05/06
 * @description 上传管理器
 */
export class UploadManager implements IUploadManager {
  /** 文件 uid 为 key，value 为 OSS 实例 */
  private ossClientMap: Map<string, OSS> = new Map();
  /** 文件 uid 为 key，value 为图片的宽度和高度 */
  private imgDimensionMap: Map<string, { width: number; height: number }> =
    new Map();
  /** 文件 uid 为 key，value 为文件上传进度回调 */
  private progressCallbackMap: Map<string, (progress: number) => void> =
    new Map();
  /** 文件 uid 为 key，value 为文件上传失败回调 */
  private failCallbackMap: Map<string, (response: UploadFailResponse) => void> =
    new Map();
  /** 文件 uid 为 key，value 为文件上传成功回调 */
  private successCallbackMap: Map<
    string,
    (response: UploadSuccessResponse) => void
  > = new Map();
  /** 文件 uid 为 key，value 为文件上传网速回调 */
  private networkSpeedCallbackMap: Map<string, (networkSpeed: number) => void> =
    new Map();
  /** 文件 uid 为 key，value 为断网恢复后重新开始上传回调 */
  private resumeUploadCallbackMap: Map<string, (uid: string) => void> =
    new Map();
  /** 文件 uid 为 key，value 为一个 Map, map 中 key 为时间戳，value 为数据量 */
  private networkSpeedMap: Map<string, Map<number, number>> = new Map();
  /** 文件 uid 为 key，value 为 networkSpeedMap 中所有 value 对应 map 中最大的 key */
  private networkMaxKeyMap: Map<string, number> = new Map();
  /** 文件 uid 为 key，value 为网速定时器 */
  private networkSpeedTimerMap: Map<string, NodeJS.Timer> = new Map();
  /** 文件 uid 为 key，value 为检查点 */
  private checkPointMap: Map<string, Checkpoint> = new Map();
  /** 文件 uid 为 key，value 为重新上传 DTO， */
  private resumeUploadMap: Map<string, ResumeUploadDTO> = new Map();
  /** 文件 uid 为 key，value 为重新上传剩余次数 */
  private retryUploadMap: Map<string, number> = new Map();
  /** 数据源 */
  // /** 失败后是否需要重试，默认不需要 */
  // private retryIfNeeded?: boolean;
  // /** 是否需要统计网速，默认不需要 */
  // private networkSpeedIfNeeded?: boolean;
  // /** 断网重连后是否需要断点续传，默认不需要 */
  // private resumeUploadAfterNetworkResume?: boolean;
  // /** 是否强制分片上传，默认根据文件大小是否大于 1 M 决策是否开启分片上传 */
  // private forceMultipartUpload?: boolean;
  /** 触发分片上传的临界大小 1 MB */
  private multipartThreshold = twoToTenthPower * twoToTenthPower;
  // private logger: ILogger | undefined;
  // private uploadErrorEventCode: string | undefined;

  constructor(options?: IUploadManagerOptions) {
    // this.logger = options?.logger;
    // this.uploadErrorEventCode = options?.uploadErrorEventCode;
    // this.recordOSSDebugInfo();
  }

  /**
   * 网络恢复后触发上传
   */
  public async resumeUploadAfterNetworkResume(): Promise<void> {
    // 1.获取之前未完成上传任务的元数据
    const keyArray = Array.from(this.resumeUploadMap.keys());
    for await (const key of keyArray) {
      await this.resumeUpload({ uid: key });
    }
  }

  /**
   * hook OSS 实例的 debug 方法，拦截 SDK 内部的报错并上报到日志平台
   */
  // private recordOSSDebugInfo = () => {
  //   // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  //   // @ts-ignore
  //   const _debug = OSS.prototype.debug;

  //   // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  //   // @ts-ignore
  //   OSS.prototype.debug = (...params) => {
  //     console.log(...params);
  //     // 获取params最后一个参数的数值是info还是error，如果是info就调用sdkLog.info error的话就调用 sdkLog.error
  //     const info = params[params.length - 1];
  //     // 解析params参数 ["request %s %s, with headers %j, !!stream: %s", "GET", "http://luozhang002.oss-cn-zhangjiakou.aliyuncs.com/?max-keys=100", {…}, false, "info"]
  //     // 规则是 %s 或者%s, 替换 字符, %j 或者%j ,替换为对象, 或者把%j对象单独打印出来
  //     // 解析逻辑 (开发者也可以自己写，这里先提供简单的解析代码，可供参考)
  //     // 最终要存储的总的信息 params.length的长度约定的至少为2，为2 直接取第一个，其他的长度需要另外处理
  //     let resultInfo = '';
  //     if (params.length === 2) {
  //       resultInfo = params[0];
  //     } else {
  //       let k = 1;
  //       const firstInfo = params[0].split(' ');
  //       const newInfo = [];
  //       for (let j = 0; j < firstInfo.length; j++) {
  //         if (firstInfo[j] === '%s' || firstInfo[j] === '%s,') {
  //           newInfo.push(params[k]);
  //           k++;
  //         } else if (firstInfo[j] === '%j' || firstInfo[j] === '%j,') {
  //           newInfo.push(JSON.stringify(params[k]));
  //           k++;
  //         } else {
  //           newInfo.push(firstInfo[j]);
  //         }
  //       }

  //       resultInfo = newInfo.join(' ');
  //     } // end else
  //     if (info !== 'info') {
  //       if (this.uploadErrorEventCode) {
  //         this.logger?.log(this.uploadErrorEventCode, { error: resultInfo });
  //       }
  //     }

  //     // 之前debug的逻辑还是保留的，localstoreage.debug = 'ali-oss'
  //     _debug(...params);
  //   };
  // };

  /**
   * 是否需要恢复上传
   */
  private checkRestoreUploadIfNeeded = (settings?: UploadManagerSettings) => {
    // 断网重连后是否需要断点续传为 true
    // 支持手动暂停和恢复上传为 true
    return (
      settings?.resumeUploadAfterNetworkResume ||
      settings?.supportManualPauseAndResume
    );
  };

  /**
   * 是否需要保存检查点
   */
  private checkSaveCheckPointIfNeeded = (settings?: UploadManagerSettings) => {
    // 断网重连后是否需要断点续传为 true
    // 支持手动暂停和恢复上传为 true
    // 失败后重试为 true
    return (
      settings?.resumeUploadAfterNetworkResume ||
      settings?.supportManualPauseAndResume ||
      settings?.retryIfNeeded
    );
  };

  /**
   * 上传文件
   */
  public async upload(param: UploadParam): Promise<void> {
    const {
      file,
      ossDataSource,
      getUploadInfoParam,
      settings,
      progressCallback,
      failCallback,
      successCallback,
      networkSpeedCallback,
      resumeUploadCallback,
      resumeUpload,
    } = param;
    if (progressCallback) {
      this.progressCallbackMap.set(file.uid, progressCallback);
    }
    if (failCallback) {
      this.failCallbackMap.set(file.uid, failCallback);
    }
    if (successCallback) {
      this.successCallbackMap.set(file.uid, successCallback);
    }
    if (resumeUploadCallback) {
      this.resumeUploadCallbackMap.set(file.uid, resumeUploadCallback);
    }
    if (settings?.networkSpeedIfNeeded && networkSpeedCallback) {
      this.networkSpeedCallbackMap.set(file.uid, networkSpeedCallback);
    }
    if (settings?.retryIfNeeded) {
      this.retryUploadMap.set(file.uid, retryUploadCount);
    }
    if (this.checkRestoreUploadIfNeeded(settings)) {
      const dto: ResumeUploadDTO = {
        stage: UploadStage.GetOSSMetaData,
        [UploadStage.GetOSSMetaData]: {
          param,
          stage: UploadStage.GetOSSMetaData,
        },
      };
      this.resumeUploadMap.set(file.uid, dto);
    }

    if (resumeUpload) {
      // 回调给上层，告知当前文件正在进行断点续传
      this.resumeUploadCallbackMap.get(file.uid)?.(file.uid);
    }

    try {
      // 如果是图片文件，获取宽高信息
      if (isImageFile(file) && file.size > 0 && file.originFileObj) {
        const imageDimension = await getImageDimension({
          file: file.originFileObj,
        });
        if (imageDimension) {
          this.imgDimensionMap.set(file.uid, imageDimension);
        }
      }

      if (ossDataSource) {
        const imageDimension = this.imgDimensionMap.get(file.uid);
        const ossResponse = await ossDataSource.getOSSMetadata({
          file: file,
          imageDimension,
          getUploadInfoParam,
          dirResCode: file.dirCode,
        });
        if (ossResponse.success && ossResponse.data) {
          await this.uploadFileToOSS({
            file,
            data: ossResponse.data,
            settings,
          });
        } else {
          this.checkRetryUploadIfNeeded({
            uid: file.uid,
            settings,
            retryCallback: async () => {
              await this.upload(param);
            },
            failCallback: () => {
              this.failCallbackMap.get(file.uid)?.({
                error: ossResponse.msg ?? uploadErrorMsg,
                prepareStageError: true,
                errorCode:
                  UploadFailErrorCode.GetOSSConfigFailedWithoutException,
              });
            },
          });
        }
      }
    } catch (error) {
      this.checkRetryUploadIfNeeded({
        uid: file.uid,
        settings,
        retryCallback: async () => {
          await this.upload(param);
        },
        failCallback: () => {
          this.failCallbackMap.get(file.uid)?.({
            error: error ? error.toString() : uploadErrorMsg,
            prepareStageError: true,
            errorCode: UploadFailErrorCode.GetOSSConfigFailed,
          });
        },
      });
    }
  }

  /**
   * 设置网络速度检测定时器
   */
  private setupNetworkSpeedTimer = (uid: string) => {
    return setInterval(() => {
      const now = new Date().getTime();
      const currentFileMaxKey = this.networkMaxKeyMap.get(uid) ?? 0;
      // 如果超过10秒没有传输数据,则清空map
      if (now - currentFileMaxKey >= tenSeconds) {
        this.networkSpeedMap.delete(uid);
      }

      const end_time = now - oneSecond;
      const start_time = end_time - oneSecond;
      let totalSize = 0;
      let totalCount = 0;
      const currentFileNetworkSpeedMap =
        this.networkSpeedMap.get(uid) ?? new Map<number, number>();
      for (let i = start_time; i <= end_time; i++) {
        if (currentFileNetworkSpeedMap.get(i)) {
          totalCount++;
          totalSize += currentFileNetworkSpeedMap.get(i) ?? 0;
        }
      }

      const network_speed =
        (totalSize / twoToTenthPower / totalCount) * oneSecond;
      this.networkSpeedCallbackMap.get(uid)?.(network_speed);
    }, oneSecond);
  };

  /**
   * 上传文件到 OSS
   */
  private uploadFileToOSS = async (param: {
    file: UploadFile;
    data: OSSMetadata;
    settings?: UploadManagerSettings;
    resumeUpload?: boolean;
  }): Promise<void> => {
    const { file, data, settings, resumeUpload } = param;

    if (resumeUpload) {
      // 回调给上层，告知当前文件正在进行断点续传
      this.resumeUploadCallbackMap.get(file.uid)?.(file.uid);
    }

    // 进入 uploadFileToOSS 后，需要构造一个以会话 ID 为 key，{file,data} 为 value 的数据结构来存储正在执行
    // 上传的任务，以便在网络从断开->恢复后或手动恢复上传，进行断点续传
    if (this.checkRestoreUploadIfNeeded(settings)) {
      const dto: ResumeUploadDTO = {
        stage: UploadStage.UploadFileToOSS,
        [UploadStage.UploadFileToOSS]: {
          file,
          data,
          settings,
          stage: UploadStage.UploadFileToOSS,
        },
      };
      this.resumeUploadMap.set(file.uid, dto);
    }

    let networkSpeedTimer: NodeJS.Timer | undefined;
    if (settings?.networkSpeedIfNeeded) {
      // 开始定时器逻辑
      /**
       * 定义一个1s的定时器
       * 每次取当前时间前1s内发生的数据传输记录,计算上传速度
       */
      networkSpeedTimer = this.networkSpeedTimerMap.get(file.uid);
      if (!networkSpeedTimer) {
        networkSpeedTimer = this.setupNetworkSpeedTimer(file.uid);
        this.networkSpeedTimerMap.set(file.uid, networkSpeedTimer);
      }
    }

    // 获取检查点
    let checkPoint: OSS.Checkpoint | undefined;
    if (this.checkSaveCheckPointIfNeeded(settings)) {
      checkPoint = this.checkPointMap.get(file.uid);
    }

    let client: OSS;
    if (settings?.resumeUploadAfterNetworkResume) {
      const clientFromMap = this.ossClientMap.get(file.uid);
      if (!clientFromMap) {
        client = new OSS({
          region: data.region,
          accessKeyId: data.accessKeyId,
          accessKeySecret: data.accessKeySecret,
          stsToken: data.token,
          bucket: data.bucket,
        });
      } else {
        client = clientFromMap;
      }
    } else {
      client = new OSS({
        region: data.region,
        accessKeyId: data.accessKeyId,
        accessKeySecret: data.accessKeySecret,
        stsToken: data.token,
        bucket: data.bucket,
      });
    }

    try {
      this.ossClientMap.set(file.uid, client);

      // 如果 forceMultipartUpload 为 true，则进行分片上传
      let multipartIfNeeded = !!settings?.forceMultipartUpload;
      if (settings?.forceMultipartUpload === undefined) {
        // 如果 forceMultipartUpload 为 false 或 undefined，则判断文件大小是否超出了 multipartThreshold
        multipartIfNeeded = file.size > this.multipartThreshold;
      }

      let uploadResult: { res: NormalSuccessResponse } | undefined;
      if (multipartIfNeeded) {
        uploadResult = await client.multipartUpload(
          data.ossPath,
          file.originFileObj,
          {
            // 检查点
            checkpoint: checkPoint,
            // 并发上传的个数
            parallel: parallelCount,
            // 分片大小
            partSize: partSize,
            //设置超时时间单位毫秒,此处设置为60秒
            timeout: uploadTimeout,
            // header
            headers: data.headers,
            // callback
            callback: data.callback,
            // 进度回调
            progress: async (
              progress: number,
              cpt: Checkpoint,
              res: {
                status: number;
                headers: object;
                size: number;
                rt: number;
              },
            ) => {
              if (
                settings?.networkSpeedIfNeeded &&
                cpt?.doneParts &&
                cpt.doneParts.length > 0
              ) {
                await this.handleNetworkSpeed({
                  uid: file.uid,
                  res,
                  partSize,
                });
              }

              this.progressCallbackMap.get(file.uid)?.(progress);
              if (this.checkSaveCheckPointIfNeeded(settings)) {
                this.checkPointMap.set(file.uid, cpt);
              }
            },
          },
        );
      } else {
        uploadResult = await client.put(data.ossPath, file.originFileObj, {
          //设置超时时间单位毫秒,此处设置为60秒
          timeout: uploadTimeout,
          // header
          headers: data.headers,
          // callback
          callback: data.callback,
        });
      }
      if (uploadResult.res.status === uploadSuccessCode) {
        let fileUrl = data.url ?? '';
        if (data.cdnHost) {
          fileUrl = `https://${data.cdnHost}/${data.ossPath}`;
        }

        this.successCallbackMap.get(file.uid)?.({
          fileUrl,
          uploadFile: file,
          imgDimension: this.imgDimensionMap.get(file.uid),
          ossMetadata: data,
        });
        this.clearMapByFileUID(file.uid, true);
      } else {
        this.checkRetryUploadIfNeeded({
          uid: file.uid,
          settings,
          retryCallback: async () => {
            await this.uploadFileToOSS(param);
          },
          failCallback: () => {
            // 上传失败
            this.failCallbackMap.get(file.uid)?.({
              error: uploadErrorMsg,
              ossUploadError: true,
              errorCode: UploadFailErrorCode.OSSUploadFinishStatusNotEqualTo200,
            });
            this.clearMapByFileUID(file.uid);
          },
        });
      }
    } catch (error) {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      if (error.code === 'ConnectionTimeoutError') {
        this.checkRetryUploadIfNeeded({
          uid: file.uid,
          settings,
          retryCallback: async () => {
            await this.uploadFileToOSS(param);
          },
          failCallback: () => {
            this.failCallbackMap.get(file.uid)?.({
              error: uploadTimeoutErrorMsg,
              timeout: true,
              errorCode: UploadFailErrorCode.Timeout,
            });
            this.clearMapByFileUID(file.uid);
          },
        });

        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
      } else if (client.isCancel()) {
        // 开启了手动暂停和恢复并且文件的状态不是已取消，则不回调 failCallback
        if (
          settings?.supportManualPauseAndResume &&
          file.status !== UploadStatus.Canceled
        ) {
          return;
        }

        this.failCallbackMap.get(file.uid)?.({
          error: uploadCanceledMsg,
          canceled: true,
          errorCode: UploadFailErrorCode.Canceled,
        });
        this.clearMapByFileUID(file.uid);
      } else {
        this.checkRetryUploadIfNeeded({
          uid: file.uid,
          settings,
          retryCallback: async () => {
            await this.uploadFileToOSS(param);
          },
          failCallback: () => {
            this.failCallbackMap.get(file.uid)?.({
              error: error ? error.toString() : uploadErrorMsg,
              ossUploadError: true,
              errorCode: UploadFailErrorCode.OSSUploadFailed,
            });
            this.clearMapByFileUID(file.uid);
          },
        });
      }
    }
  };

  /**
   * 绑定回调
   */
  public bindCallback(param: {
    uid: string;
    callBack: {
      progressCallback?: ((progress: number) => void) | undefined;
      failCallback?: ((response: UploadFailResponse) => void) | undefined;
      successCallback?: ((response: UploadSuccessResponse) => void) | undefined;
      networkSpeedCallback?: ((networkSpeed: number) => void) | undefined;
    };
  }): void {
    const { uid, callBack } = param;
    if (callBack.progressCallback) {
      this.progressCallbackMap.set(uid, callBack.progressCallback);
    }
    if (callBack.failCallback) {
      this.failCallbackMap.set(uid, callBack.failCallback);
    }
    if (callBack.successCallback) {
      this.successCallbackMap.set(uid, callBack.successCallback);
    }
    if (callBack.networkSpeedCallback) {
      this.networkSpeedCallbackMap.set(uid, callBack.networkSpeedCallback);
    }
  }

  /**
   * 取消上传
   */
  public async cancelUpload(param: { uid: string }): Promise<void> {
    const { uid } = param;
    try {
      const ossClient = this.ossClientMap.get(uid);
      if (ossClient) {
        // https://github.com/ali-sdk/ali-oss/issues/384
        // cancel 方法会保留分片
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        ossClient.cancel();
        // 取消上传之后删除掉 checkPoint，确保重传是从 0% 开始的
        this.checkPointMap.delete(uid);
      }

      // 这里不需要 clearMapByFileUID，原因是  ossClient.cancel(); 执行后会走 uploadFileToOSS 方法的 catch 从句的 client.isCancel()，在那里面会执行 clearMapByFileUID
      // 清理 uid 对应的所有数据
      // this.clearMapByFileUID(uid, true);
    } catch (error) {
      this.failCallbackMap.get(uid)?.({
        error: error ? error.toString() : '取消上传失败',
        canceled: true,
        errorCode: UploadFailErrorCode.CancelFailed,
      });
    }
  }

  /**
   * 暂停上传
   */
  public async pauseUpload(param: { uid: string }): Promise<void> {
    const { uid } = param;
    try {
      const ossClient = this.ossClientMap.get(uid);
      if (ossClient) {
        // https://github.com/ali-sdk/ali-oss/issues/384
        // cancel 方法会保留分片
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        this.ossClientMap.get(uid)?.cancel();
      }
    } catch (error) {
      this.failCallbackMap.get(uid)?.({
        error: error ? error.toString() : '暂停上传失败',
        pause: true,
        errorCode: UploadFailErrorCode.PauseFailed,
      });
    }
  }

  /**
   * 恢复上传
   * @param {Object} param - 恢复上传所需参数
   */
  public async resumeUpload(param: { uid: string }): Promise<void> {
    const resumeData = this.resumeUploadMap.get(param.uid);
    try {
      if (resumeData) {
        if (resumeData.stage === UploadStage.GetOSSMetaData) {
          const uploadParam = resumeData[UploadStage.GetOSSMetaData]?.param;
          if (uploadParam) {
            await this.upload({
              ...uploadParam,
              resumeUpload: true,
            });
          }
        } else if (resumeData.stage === UploadStage.UploadFileToOSS) {
          const uploadParam = resumeData[UploadStage.UploadFileToOSS];
          if (uploadParam) {
            await this.uploadFileToOSS({
              ...uploadParam,
              resumeUpload: true,
            });
          }
        }
      }
    } catch (error) {
      this.failCallbackMap.get(param.uid)?.({
        error: error ? error.toString() : '恢复上传失败',
        resume: true,
        errorCode: UploadFailErrorCode.ResumeFailed,
      });
    }
  }

  /**
   * 清理 Map
   * @param fileUId 文件唯一标识
   * @param ignoreSettings 是否忽略设置，直接清理
   * @returns
   */
  private clearMapByFileUID = (fileUId: string, ignoreSettings?: boolean) => {
    if (!ignoreSettings) {
      // 如果 ignoreSettings 不为 true 并且需要断点续传，则不清理数据
      const resumeData = this.resumeUploadMap.get(fileUId);
      if (resumeData?.stage === UploadStage.GetOSSMetaData) {
        if (
          this.checkRestoreUploadIfNeeded(
            resumeData[UploadStage.GetOSSMetaData]?.param?.settings,
          )
        ) {
          return;
        }
      } else if (resumeData?.stage === UploadStage.UploadFileToOSS) {
        if (
          this.checkRestoreUploadIfNeeded(
            resumeData[UploadStage.UploadFileToOSS]?.settings,
          )
        ) {
          return;
        }
      }
    }

    this.ossClientMap.delete(fileUId);
    this.imgDimensionMap.delete(fileUId);
    this.progressCallbackMap.delete(fileUId);
    this.failCallbackMap.delete(fileUId);
    this.successCallbackMap.delete(fileUId);
    this.networkSpeedCallbackMap.delete(fileUId);
    this.checkPointMap.delete(fileUId);
    this.networkSpeedTimerMap.delete(fileUId);
    this.resumeUploadMap.delete(fileUId);
    this.retryUploadMap.delete(fileUId);
  };

  /**
   * 处理分片上传的参数
   * @param {object} param - 参数
   * @param {string} param.uid - 文件唯一标识
   * @param {object} param.res - 上传返回数据
   * @param {number} param.partSize - 分片大小
   */
  private handleNetworkSpeed = async (param: {
    uid: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    res: { status: number; headers: any; size: number; rt: number };
    partSize: number;
  }) => {
    const { uid, res, partSize } = param;
    const spend_time = res.rt; //单位ms
    // const end_time = new Date(res.headers.date).getTime();
    const end_time = Date.now();
    const start_time = end_time - spend_time;
    const network_speed = Math.round(partSize / spend_time); // 每ms中上传的字节(b)数
    if (network_speed === 0) {
      // nothing to do
    } else {
      await this.handleNetworkSpeedChange({
        uid,
        start_time,
        end_time,
        network_speed,
      });
    }
  };

  /**
   * 处理上传对象
   * @param {object} param - 参数
   * @param {string} param.uid - 文件唯一标识
   * @param {number} param.start_time - 开始时间
   * @param {number} param.end_time - 结束时间
   * @param {number} param.network_speed - 平均每 ms 传输的字节数
   */
  private async handleNetworkSpeedChange(param: {
    uid: string;
    start_time: number;
    end_time: number;
    network_speed: number;
  }) {
    const { uid, start_time, end_time, network_speed } = param;
    const networkMaxKey = this.networkMaxKeyMap.get(uid) ?? 0;
    // 如果超过10秒没有传输数据,则清空map
    if (start_time - networkMaxKey >= tenSeconds) {
      this.networkSpeedMap.delete(uid);
    }

    const currentFileNetworkSpeedMap =
      this.networkSpeedMap.get(uid) ?? new Map<number, number>();
    for (let i = start_time; i <= end_time; i++) {
      const value = currentFileNetworkSpeedMap.get(i);
      // console.log('onChange', value);
      if (value) {
        // eslint-disable-next-line no-await-in-loop
        await this.updateNetworkSpeed({
          uid,
          i,
          value: value + network_speed,
        });
      } else {
        // eslint-disable-next-line no-await-in-loop
        await this.updateNetworkSpeed({
          uid,
          i,
          value: network_speed,
        });
      }
    }
  }

  // private map = new Map<number>; //定义一个map对象,用来存放每一ms的数据量, key: 毫秒 value: 字节数,示例: 1578648506560: 50
  // private map_max_key = 0; // 当前map中最大的key
  private updateNetworkSpeed = async (param: {
    uid: string;
    i: number;
    value: number;
  }) => {
    const { uid, i, value } = param;
    const currentFileNetworkSpeedMap =
      this.networkSpeedMap.get(uid) ?? new Map<number, number>();
    currentFileNetworkSpeedMap.set(i, value);
    this.networkSpeedMap.set(uid, currentFileNetworkSpeedMap);
    this.networkMaxKeyMap.set(uid, i);
  };

  /**
   * 检查是否可以重试
   */
  private checkRetryUploadIfNeeded = (param: {
    uid: string;
    settings?: UploadManagerSettings;
    retryCallback: () => void;
    failCallback: () => void;
  }) => {
    const { uid, settings, retryCallback, failCallback } = param;
    if (!settings?.retryIfNeeded) {
      failCallback();
      return;
    }

    const leftRetryCount = this.retryUploadMap.get(uid);
    if (leftRetryCount && leftRetryCount > 0) {
      this.retryUploadMap.set(uid, leftRetryCount - 1);
      retryCallback();
    } else {
      failCallback();
    }
  };
}
