/* eslint-disable @typescript-eslint/no-magic-numbers */
import type { YTRequest } from '@slt/net';
import type { StorageTimeType } from './StorageTimeType';

export interface GetFileUploadInfoParam {
  /**
   * 非必填，业务code传递，英文驼峰命名，不传递会存储至默认存储目录
   */
  bizCode?: string;
  /**
   * 非必填，默认存储为永久，存储时间类型，15=15天，10000=永久
   */
  storageTimeType?: StorageTimeType;
}

export interface GetFileUploadInfoForSysParam extends GetFileUploadInfoParam {
  /**
   * 随机 key
   */
  key: string;
  /**
   * 对key的加密，加密算法为aes128，密钥为C8E80F40E9B5445A
   */
  secretKey: string;
}

/**
 *     "accessKeyId": "STS.NTTWk88Tzpsrt5iMgKM3cRA8z", // 访问密钥AccessKey ID
    "accessKeySecret": "HtV1zYafmj7yqZr4gMoYi4vj2LxQyBEtkw5iqWw69FHM", // 访问密钥AccessKey Secret
    "bucket": "yuntisys", // 上传bucket
    "cdnHost": "yuntisys.bookln.cn", // 上传文件完成后cdn链接替换
    "region": "oss-cn-qingdao",
    "token": "CAISiQJ1q6Ft5B2yfSjIr5fhHNGM1Ytbx7GZdhPYqWceQbxPvYSTmDz2IH5OfXVtCOsbt/U3nmxX6/oSlr19SptIeFTAasJ8q80NrkX5JdKH4pRKJX2fYcT3d1KIAjvXgeXwAYygPv6/F96pb1fb7FwRpZLxaTSlWXG8LJSNkuQJR98LXw6+H1EkbZUsUWkEksIBMmbLPvuAKwPjhnGqbHBloQ1hk2hym8/dq4++kkOC1gClmr5O+N2se8b6MphWUc0hA4vv7otfbbHc1SNc0R9O+ZptgbZMkTW95Y/HWgUMsk7baruMqIEwcVMpfNYzGqBFqPXhjfl/s+DanI/60A1XOuVYQ786okA/P2euGoABoWrYtVZc0jH3Ww817fxDIEZ0cFr0lT9J8zYrqtah9riilaZ2L82CFPBeLPF4Nzf2FKWwd+eqPYYz+CHx+5z8NKVgF7BKNEzi0BVrSryn8cRsa7yrlaPl/QriroF5c0eFby151NMImx94/pveGbv7O1du2YJXhjgogPTo6A53PdQ=",
    "uploadDir": "app/upload/slt/1/default/" // 上传文件路径需要在当前文件夹路径之下
 */
export interface GetFileUploadInfoResponse {
  /**
   * 访问密钥AccessKey ID
   */
  accessKeyId: string;
  /**
   * 访问密钥AccessKey Secret
   */
  accessKeySecret: string;
  /**
   * 上传bucket
   */
  bucket: string;
  /**
   * 上传文件完成后cdn链接替换
   */
  cdnHost: string;
  /**
   * oss-cn-qingdao
   */
  region: string;
  /**
   * token
   */
  token: string;
  /**
   * 上传文件路径需要在当前文件夹路径之下
   */
  uploadDir: string;
}

export class CommServiceApi {
  /**
   * 通用获取sts文件上传信息（有效期永久）
   */
  static getFileUploadInfo(
    data: GetFileUploadInfoParam,
  ): YTRequest<GetFileUploadInfoResponse> {
    return {
      url: '/basic/comm/file/get/info',
      data: data as Record<string, unknown>,
    };
  }

  /**
   * 通用获取sts文件上传信息（有效期15天）
   */
  static get15DayFileUploadInfoFor(
    data: Omit<GetFileUploadInfoParam, 'storageTimeType'>,
  ): YTRequest<GetFileUploadInfoResponse> {
    return {
      url: '/commservice/get15DayFileUploadInfoFor.do',
      data: data as Record<string, unknown>,
    };
  }

  /**
   * 通用获取sts文件上传信息（有效期90天）
   */
  static get90DayFileUploadInfoFor(
    data: Omit<GetFileUploadInfoParam, 'storageTimeType'>,
  ): YTRequest<GetFileUploadInfoResponse> {
    return {
      url: '/commservice/get90DayFileUploadInfoFor.do',
      data: data as Record<string, unknown>,
    };
  }

  /**
   * 通用获取sts文件上传信息-无需登录
   */
  static getFileUploadInfoForSys(
    data: GetFileUploadInfoForSysParam,
  ): YTRequest<GetFileUploadInfoResponse> {
    return {
      url: '/commservice/getFileUploadInfoForSys.do',
      data: data as unknown as Record<string, unknown>,
    };
  }

  /**
   * 通用获取sts文件上传信息-无需登录（有效期15天）
   */
  static get15DayFileUploadInfoForSys(
    data: Omit<GetFileUploadInfoForSysParam, 'storageTimeType'>,
  ): YTRequest<GetFileUploadInfoResponse> {
    return {
      url: '/commservice/get15DayFileUploadInfoForSys.do',
      data: data as unknown as Record<string, unknown>,
    };
  }
}
