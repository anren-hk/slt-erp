import type { INetworking, YTRequest, YTResponse } from '@slt/net';
import { v4 as uuidv4 } from 'uuid';
import { AESEncrypt } from './AESEncrypt';
import type { GetFileUploadInfoParam, GetFileUploadInfoResponse } from './api';
import { CommServiceApi } from './api';
import { getFileExtension } from './getFileExtension';
import { isImageFile } from './isImageFile';
import type {
  OSSMetadata,
  OSSMetadataResponse,
  IUploadDataSource,
} from './types';
import type { UploadFile } from './UploadFile';
import { StorageTimeType } from './StorageTimeType';
import { decryptAES_ECB } from './AESDecrypt';

export interface CommonUploadDataSourceOptions {
  net?: INetworking;
  userId?: number;
  baseUrl?: string;
  uploadWithoutUserLogin?: boolean;
  /**
   * 是否保留原始文件名，默认为 false
   * 注意：仅对非图片文件生效
   */
  isRetainOriginalFileName?: boolean;
  /**
   * 上传 HTTP Header 配置
   * https://help.aliyun.com/zh/oss/user-guide/manage-object-metadata-10
   */
  uploadHeaderConfig?: {
    /**
     * 上传成功后是否禁用文件预览，默认不禁用
     * 假设待上传文件原始文件名为 123.png, 如果传 true，则会在上传 headers 中设置 Content-Disposition: attachment"
     */
    disablePreviewAfterUploaded?: boolean;
  };
}

export class CommonUploadDataSource implements IUploadDataSource {
  private net?: INetworking;
  private userId?: number;
  private baseUrl?: string;
  private uploadWithoutUserLogin?: boolean;
  private isRetainOriginalFileName?: boolean;
  private uploadHeaderConfig?: {
    /**
     * 上传成功后是否禁用文件预览，默认不禁用
     * 假设待上传文件原始文件名为 123.png, 如果传 true，则会在上传 headers 中设置 Content-Disposition: attachment"
     */
    disablePreviewAfterUploaded?: boolean;
    /**
     * 上传文件下载时是否保留文件名
     * @description disablePreviewAfterUploaded 为 true 时，keepFileName 设置无效，会强制保留
     */
    keepFileName?: boolean;
  };

  constructor(options: CommonUploadDataSourceOptions) {
    this.net = options.net;
    this.userId = options.userId;
    this.baseUrl = options.baseUrl;
    this.uploadWithoutUserLogin = options.uploadWithoutUserLogin;
    this.uploadHeaderConfig = options.uploadHeaderConfig;
    this.isRetainOriginalFileName = options.isRetainOriginalFileName;
  }

  private generateUploadFileName = (param: {
    file: UploadFile;
    imageDimension?: { width: number; height: number } | undefined;
  }) => {
    const { file, imageDimension } = param;
    const fileExtension = getFileExtension(file.name);
    const userId = this.userId ?? Date.now();
    const randomKey = uuidv4().replace('-', '');
    if (isImageFile(file) && imageDimension) {
      return `${userId}_${imageDimension.width}_${imageDimension.height}_${randomKey}.${fileExtension}`;
    } else if (!isImageFile(file) && this.isRetainOriginalFileName) {
      return `${file.name}-retainOriginalFileName-${userId}_${randomKey}.${fileExtension}`;
    } else {
      return `${userId}_${randomKey}.${fileExtension}`;
    }
  };

  private generateKeyAndSecretKey = () => {
    // 随机生成长度 8 - 16 位的字符串
    const key = uuidv4();
    // 加密算法为aes128，密钥为C8E80F40E9B5445A，基于 randomString 生成 secretKey
    const secretKey = AESEncrypt(key);
    return {
      key,
      secretKey,
    };
  };

  /**
   * 获取 OSS 元数据
   */
  getOSSMetadata = async (param: {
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
  }) => {
    const { getUploadInfoParam, file } = param;

    let request: YTRequest<GetFileUploadInfoResponse>;
    let isEncryptData = false;
    if (this.uploadWithoutUserLogin) {
      const { key, secretKey } = this.generateKeyAndSecretKey();
      if (getUploadInfoParam?.storageTimeType === StorageTimeType.FifteenDays) {
        request = CommServiceApi.get15DayFileUploadInfoForSys({
          ...(getUploadInfoParam ?? {}),
          key,
          secretKey,
        });
      } else {
        request = CommServiceApi.getFileUploadInfoForSys({
          ...(getUploadInfoParam ?? {}),
          key,
          secretKey,
        });
      }
    } else {
      if (getUploadInfoParam?.storageTimeType === StorageTimeType.FifteenDays) {
        request = CommServiceApi.get15DayFileUploadInfoFor({
          ...(getUploadInfoParam ?? {}),
        });
      } else if (
        getUploadInfoParam?.storageTimeType === StorageTimeType.NinetyDays
      ) {
        request = CommServiceApi.get90DayFileUploadInfoFor({
          ...(getUploadInfoParam ?? {}),
        });
      } else {
        isEncryptData = true;
        request = CommServiceApi.getFileUploadInfo({
          ...(getUploadInfoParam ?? {}),
        });
      }
    }

    const fileName = this.generateUploadFileName(param);
    const response: YTResponse<GetFileUploadInfoResponse> | undefined =
      await this.net?.fetch?.({
        ...request,
        baseHost: this.baseUrl,
      });
    const metadataResponse: OSSMetadataResponse = {
      success: response?.success ?? false,
    };
    if (response) {
      if (response.success && response.data) {
        const responseData =
          isEncryptData && typeof response.data === 'string'
            ? decryptAES_ECB(response.data)
            : response.data;

        const ossPath =
          responseData.uploadDir !== '/'
            ? `${responseData.uploadDir}${fileName}`
            : fileName;
        const metadata: OSSMetadata = {
          token: responseData.token,
          region: responseData.region,
          bucket: responseData.bucket,
          accessKeyId: responseData.accessKeyId,
          accessKeySecret: responseData.accessKeySecret,
          cdnHost: responseData.cdnHost,
          uploadDir: responseData.uploadDir,
          ossPath,
        };

        if (this.uploadHeaderConfig?.disablePreviewAfterUploaded) {
          if (file.originFileObj?.name) {
            metadata.headers = {
              'Content-Disposition': `attachment; filename=${encodeURIComponent(
                file.originFileObj.name,
              )}`,
            };
          } else {
            metadata.headers = {
              'Content-Disposition': 'attachment',
            };
          }
        } else {
          if (
            this.uploadHeaderConfig?.keepFileName &&
            file.originFileObj?.name
          ) {
            metadata.headers = {
              'Content-Disposition': `inline; filename=${encodeURIComponent(
                file.originFileObj.name,
              )}`,
            };
          }
        }

        metadataResponse.data = metadata;
      } else {
        metadataResponse.msg = response.msg;
      }
    }

    return metadataResponse;
  };

  getDataSourceKey = () => {
    return this.userId?.toString() ?? '';
  };
}
