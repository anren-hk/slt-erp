import { UploadStatus } from '@slt/upload-core';
import { useCallback, useMemo } from 'react';
import { uploadSuccessPercent } from '../../constants';
import type { UploadFileItemProps } from './UploadFileItem.types';

export const useUploadFileItem = (props: UploadFileItemProps) => {
  const { file, onRemove, ...rest } = props;

  const onClickRemoveFile = useCallback(() => {
    onRemove(file);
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
      //https://zentao.shuliantong.cn/bug-view-9220.html
      const percent = file.percent ?? 0;

      if (Number.isInteger(percent)) {
        return percent;
      }

      return Math.floor(percent * 100);
    }
  }, [file]);

  const percentStatus = useMemo(() => {
    if (file.status === UploadStatus.Uploading) {
      return 'active';
    }
    if (file.status === UploadStatus.Error) {
      return 'exception';
    }
    if (file.status === UploadStatus.Done) {
      return 'success';
    }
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
