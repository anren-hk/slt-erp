import type { UploadFile, YTUploadRef } from '@slt/upload-core';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { msgWarn } from '../../message/Message';
import {
  BYTES_IN_MB,
  defaultMaxCount,
  defaultMaxSingleSize,
  fileUploadTypeArr,
} from '../constants';
import { getSourceSuffix } from '../utils';
import type { FileUploadProps, UploadInfoItem } from './FileUpload.types';
import type { UploadFileItemProps } from './uploadFileItem/UploadFileItem.types';

export const useFileUpload = (props: FileUploadProps) => {
  const {
    fileType = ['excel'],
    maxDataLength = '10万',
    maxCount = defaultMaxCount,
    maxSingleSize = defaultMaxSingleSize,
    value: uploadFileList = [],
    onChange,
    ...rest
  } = props;

  const uploadRef = useRef<YTUploadRef>(null);
  const uploadFileListRef = useRef<UploadFile[]>(uploadFileList);

  useEffect(() => {
    // 外部在请求获取完成后上传的信息后，value值变化，将初始的value给到 uploadFileListRef
    // if (uploadFileList.length && !uploadFileListRef.current?.length) {
    //   uploadFileListRef.current = uploadFileList;
    // }
    uploadFileListRef.current = uploadFileList;
  }, [uploadFileList]);

  const uploadInfo = useMemo(() => {
    const fileTypeArray = Array.isArray(fileType) ? fileType : [fileType];

    return fileTypeArray.map((type) =>
      fileUploadTypeArr.find((item) => item.value === type),
    );
  }, [fileType]);

  const validatorUpload = useCallback(
    (params: { file: File }): boolean => {
      const { file } = params;
      const { name = '', size } = file || {};

      const suffix = getSourceSuffix(name);

      let allowedTypes: string[] = [];

      allowedTypes = uploadInfo.flatMap((info) => info?.types || []);
      if (!allowedTypes.includes(suffix)) {
        msgWarn('上传文件类型不合法');
        return false;
      } else if (size > maxSingleSize * BYTES_IN_MB) {
        msgWarn(`单个文件大小不超过${maxSingleSize}MB`);
        return false;
      } else {
        return true;
      }
    },
    [maxSingleSize, uploadInfo],
  );

  const handleBeforeUpload = useCallback(
    (acceptedFiles: File[]): boolean => {
      if (
        maxCount >= 1 &&
        [...uploadFileList, ...acceptedFiles].length > maxCount
      ) {
        msgWarn(`上传文件数量不超过${maxCount}个`);
        return false;
      }

      for (const file of acceptedFiles) {
        const isValid = validatorUpload({ file });
        if (!isValid) {
          return false;
        }
      }

      return true;
    },
    [maxCount, uploadFileList, validatorUpload],
  );

  const onRemove = useCallback(
    (file: UploadFile) => {
      const newFileList = uploadFileListRef.current.filter(
        (item) => item.uid !== file.uid,
      );
      uploadFileListRef.current = newFileList;
      onChange?.(newFileList);
    },
    [onChange],
  );

  const uploadFileItemList = useMemo(() => {
    return uploadFileList?.map(
      (file): UploadFileItemProps & { key: string } => {
        return {
          file,
          key: file.uid,
          onRemove: onRemove,
        };
      },
    );
  }, [onRemove, uploadFileList]);

  const handleDrop = useCallback(
    async (files: File[]) => {
      const isCheckPass = handleBeforeUpload(files);
      if (!isCheckPass) {
        return;
      }

      const list = await uploadRef.current?.uploadFilesWithCheck(files);

      if (list?.length) {
        uploadFileListRef.current = [...uploadFileListRef.current, ...list];

        onChange?.(uploadFileListRef.current);
      }
    },
    [handleBeforeUpload, onChange],
  );

  const handleFileExceedSizeLimit = () => {
    msgWarn('文件大小超出限制');
  };

  const handleFileChange = useCallback(
    ({ file }: { file: UploadFile }) => {
      uploadFileListRef.current = uploadFileListRef.current.map((item) => {
        if (item.uid === file.uid) {
          return {
            ...file,
          };
        } else {
          return item;
        }
      });

      onChange?.(uploadFileListRef.current);
    },
    [onChange],
  );

  const accept = useMemo(() => {
    return (
      uploadInfo
        .flatMap((info) => info?.types?.map((item) => '.' + item) || [])
        ?.join() || ''
    );
  }, [uploadInfo]);

  const disabled = useMemo(() => {
    return uploadFileList?.length >= maxCount;
  }, [maxCount, uploadFileList?.length]);

  return {
    ...rest,
    maxCount,
    fileType,
    uploadFileItemList,
    uploadInfo,
    maxDataLength,
    maxSingleSize,
    accept,
    disabled,
    uploadRef,
    handleDrop,
    handleFileChange,
    handleFileExceedSizeLimit,
  };
};
