import { UploadStatus } from '@slt/upload-core';
import { useCallback, useMemo } from 'react';
import { uploadSuccessPercent } from '../../constants';
import type { FileUploadItemProps } from '../types';

export const useFileUploadItem = (props: FileUploadItemProps) => {
  const { file, onRemove, ...rest } = props;

  const onClickRemoveFile = useCallback(() => {
    onRemove?.(file);
  }, [file, onRemove]);

  const errorClassName = useMemo(() => {
    if (file.status === UploadStatus.Error) {
      return '!text-red';
    } else {
      return '';
    }
  }, [file.status]);

  const percent = useMemo(() => {
    if (file.status === UploadStatus.Done) {
      return uploadSuccessPercent;
    } else {
      return file.percent ?? 0;
    }
  }, [file.percent, file.status]);

  const percentStatus: 'active' | 'exception' | 'success' | 'normal' =
    useMemo(() => {
      if (file.status === UploadStatus.Uploading) {
        return 'active';
      }
      if (file.status === UploadStatus.Error) {
        return 'exception';
      }
      if (file.status === UploadStatus.Done) {
        return 'success';
      }
      return 'normal';
    }, [file.status]);

  return {
    ...rest,
    file,
    errorClassName,
    percent,
    percentStatus,
    onClickRemoveFile,
  };
};
