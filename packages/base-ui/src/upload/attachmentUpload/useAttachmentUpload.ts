import type { UploadFile, YTUploadRef } from '@slt/upload-core';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { msgError, msgWarn } from '../../message/Message';
import {
  allFileUploadTypeArr,
  basicImageType,
  BYTES_IN_MB,
  defaultMaxCount,
  defaultMaxSingleSize,
} from '../constants';
import { getSourceSuffix } from '../utils';
import type { AttachmentUploadProps, FileUploadItemProps } from './types';
import type { Accept, FileRejection } from 'react-dropzone';
import { UploadStatus } from '@slt/upload-core';

export const useAttachmentUpload = (props: AttachmentUploadProps) => {
  const {
    fileType = ['word', 'excel', 'pdf', 'image'],
    maxCount = defaultMaxCount,
    maxSingleSize = defaultMaxSingleSize,
    value: uploadFileList = [],
    isView = false,
    onChange,
    handleAfterUpload,
    ...rest
  } = props;

  const uploadRef = useRef<YTUploadRef>(null);
  const uploadFileListRef = useRef<UploadFile[]>(uploadFileList);

  useEffect(() => {
    // 外部在请求获取完成后上传的信息后，value值变化，将初始的value给到 uploadFileListRef
    uploadFileListRef.current = uploadFileList;
  }, [uploadFileList]);

  const uploadInfo = useMemo(() => {
    return fileType
      .map((item) => {
        return allFileUploadTypeArr.find((type) => type.value === item);
      })
      .filter((item) => item !== undefined);
  }, [fileType]);

  const uploadTypes = useMemo(() => {
    return uploadInfo.map((item) => item.types).flat() || [];
  }, [uploadInfo]);

  const accept = useMemo(() => {
    return uploadInfo.reduce((accumulator, current) => {
      return { ...accumulator, ...current.accept };
    }, {}) as Accept;
  }, [uploadInfo]);

  const validatorUpload = useCallback(
    (params: { file: File }): boolean => {
      const { file } = params;
      const { name = '', size } = file || {};
      const suffix = getSourceSuffix(name);
      if (!uploadTypes.includes(suffix)) {
        msgWarn('上传文件类型不合法');
        return false;
      } else if (size > maxSingleSize * BYTES_IN_MB) {
        msgWarn(`单个文件大小不超过${maxSingleSize}MB`);
        return false;
      } else {
        return true;
      }
    },
    [maxSingleSize, uploadTypes],
  );

  const handleValidators = useCallback(
    (files: File[]) => {
      for (const file of files) {
        const isValid = validatorUpload({ file });
        if (!isValid) {
          return false;
        }
      }
      return true;
    },
    [validatorUpload],
  );

  const handleBeforeUpload = useCallback(
    (
      acceptedFiles: File[],
    ): {
      isCheckPass: boolean;
      newFiles?: File[];
    } => {
      if (acceptedFiles.length === 0) {
        return {
          isCheckPass: false,
        };
      }
      if (
        maxCount >= 1 &&
        [...uploadFileList, ...acceptedFiles].length > maxCount
      ) {
        msgWarn(`上传文件数量不超过${maxCount}个，已自动过滤`);
        const newFiles = acceptedFiles.slice(
          0,
          maxCount - uploadFileList.length,
        );

        const isValid = handleValidators(newFiles);
        if (!isValid) {
          return {
            isCheckPass: false,
          };
        }
        return {
          isCheckPass: true,
          newFiles,
        };
      }

      const isValid = handleValidators(acceptedFiles);
      if (!isValid) {
        return {
          isCheckPass: false,
        };
      }

      return {
        isCheckPass: true,
      };
    },
    [maxCount, uploadFileList, handleValidators],
  );

  const onRemove = useCallback(
    (file: UploadFile) => {
      const newFileList = uploadFileListRef.current.filter(
        (item) => item.uid !== file.uid,
      );
      uploadFileListRef.current = newFileList;
      onChange?.(newFileList);
      handleAfterUpload?.(newFileList);
    },
    [onChange, handleAfterUpload],
  );

  const uploadFileItemList = useMemo(() => {
    return uploadFileList?.map((file): FileUploadItemProps => {
      return {
        file,
        onRemove: onRemove,
        isView: isView,
      };
    });
  }, [onRemove, uploadFileList, isView]);

  const handleDrop = useCallback(
    async (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      const files =
        fileRejections.length > 0
          ? fileRejections.map((item) => item.file)
          : acceptedFiles;

      const { isCheckPass, newFiles } = handleBeforeUpload(files);
      if (!isCheckPass) {
        return;
      }

      const list = await uploadRef.current?.uploadFilesWithCheck(
        newFiles ?? files,
      );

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
      if (file.status === UploadStatus.Error) {
        onRemove(file);
        msgError(`${file.name}上传失败`);
        return;
      }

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
      file.status === UploadStatus.Done &&
        handleAfterUpload?.(uploadFileListRef.current);
    },
    [onChange, onRemove, handleAfterUpload],
  );

  const disabled = useMemo(() => {
    return uploadFileList?.length >= maxCount;
  }, [maxCount, uploadFileList?.length]);

  /*
   * @functionName 剪贴板上传
   * @description 受api限制 该方法只能上传常见图片不支持文件上传
   **/
  const handleClipboardUpload = useCallback(async (): Promise<void> => {
    try {
      if (navigator.clipboard?.read) {
        try {
          const clipboardItems = await navigator.clipboard.read();
          const files: File[] = [];

          for (const clipboardItem of clipboardItems) {
            for (const type of clipboardItem.types) {
              if (type.startsWith('image/')) {
                const blob = await clipboardItem.getType(type);
                const extension =
                  basicImageType[type as keyof typeof basicImageType]?.[0] ||
                  '.png';
                const fileName = `clipboard-${Date.now()}${extension}`;
                const file = new File([blob], fileName, { type });
                files.push(file);
              }
            }
          }

          if (files.length > 0) {
            const { isCheckPass, newFiles } = handleBeforeUpload(files);
            if (!isCheckPass) {
              return;
            }

            const list = await uploadRef.current?.uploadFilesWithCheck(
              newFiles ?? files,
            );

            if (list?.length) {
              uploadFileListRef.current = [
                ...uploadFileListRef.current,
                ...list,
              ];
              onChange?.(uploadFileListRef.current);
              return;
            }
          }
        } catch (_err) {
          msgError('读取剪贴板失败，请重试');
        }
      }

      msgWarn('剪贴板中没有可上传的图片，请先复制图片到剪贴板');
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        msgError('剪贴板访问被拒绝，请检查浏览器权限设置');
      } else {
        msgError('读取剪贴板失败，请重试');
      }

      return;
    }
  }, [handleBeforeUpload, onChange]);
  return {
    ...rest,
    isView,
    maxCount,
    fileType,
    uploadFileItemList,
    uploadInfo,
    maxSingleSize,
    accept,
    disabled,
    uploadRef,
    handleDrop,
    handleFileChange,
    handleFileExceedSizeLimit,
    handleClipboardUpload,
  };
};
