import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';
import OSS from 'ali-oss';
import { useMutation } from '@slt/net-query';
import {
  queryFileUploadOssConfig,
  type FileUploadOssConfig,
} from '@slt/services';
import type { IMultipartUploadDTO } from '../type';
import { decryptAES_ECB } from '@slt/utils';

export const useUploadFn = (callback: (url: string) => void) => {
  const [loading, setLoading] = useState(false);

  const { mutate: getFileUploadOssConfig } = useMutation(
    queryFileUploadOssConfig,
  );

  const handleUploadAliOSS = async (file: File) => {
    const { name, type } = file || {};
    const suffix = type?.substring(type.indexOf('/') + 1);
    /** #{uid}_#{年月日时分秒}_#{随机数4位}.#{文件格式} */
    const randomNumber = uuidv4().slice(0, 4);
    const time = dayjs().format('YYYYMMDDHHmmss');
    const fileName = `${uuidv4()}_${time}_${randomNumber}.${suffix}`;
    try {
      setLoading(true);
      const ossData = await getBatchUploadInfo();
      const client = new OSS(ossData);
      const res: IMultipartUploadDTO = await client
        .multipartUpload(`/${ossData?.uploadDir}${fileName}`, file)
        .finally(() => setLoading(false));

      const { status } = res.res || {};
      if (status === 200) {
        const { cdnHost = '' } = ossData || {};
        const url = `https://${cdnHost}${res?.name}`;
        callback?.(url);
      }
    } catch (error) {
      //
    }
  };

  /** 获取上传到阿里云OSS需要的数据 */
  const getBatchUploadInfo = async () => {
    const res = await getFileUploadOssConfig();
    if (res.success && res.data) {
      const decryptedData: FileUploadOssConfig = decryptAES_ECB(res.data);
      return {
        ...decryptedData,
        stsToken: decryptedData?.token,
      };
    }
  };

  return { loading, getBatchUploadInfo, handleUploadAliOSS };
};
