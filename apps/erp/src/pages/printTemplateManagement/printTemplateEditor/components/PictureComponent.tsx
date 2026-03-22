import { useCallback } from 'react';
import { v4 } from 'uuid';
import {
  Button,
  defaultAcceptImageSuffix,
  msgSuccess,
  msgWarn,
  UploadOutlined,
  YTUpload,
} from '@slt/base-ui';
import { BYTES_IN_MB } from '@slt/base-utils';
import {
  UploadStatus,
  type UploadFile,
  type UploadSuccessResponse,
} from '@slt/upload-core';
import { ControlType } from '../constants';
import type { ControlInfo } from '../types';

const fileSizeLimit = 0.5;

type Props = {
  setCurrentId: (id: string) => void;
  onAddControl: (obj: ControlInfo) => void;
};

/**图片控件 */
export const PictureComponent = (props: Props) => {
  const { setCurrentId, onAddControl } = props;

  const handleFileChange = useCallback(
    (obj: { file: UploadFile; success: UploadSuccessResponse }) => {
      const { file } = obj;
      if (file.status === UploadStatus.Done && file.url) {
        msgSuccess('上传成功');
        const id = v4();
        const info = {
          type: ControlType.Picture,
          id,
          label: file.url,
          value: 'picture',
          style: {
            width: 40,
            height: 20,
            left: 0,
            top: 0,
          },
        } as ControlInfo;
        onAddControl(info);
        setCurrentId(id);
      }
    },
    [onAddControl, setCurrentId],
  );

  const beforeUpload = useCallback((file: File) => {
    const { type, size } = file;
    const suffix = `.${type.split('/')?.[1]}`;

    if (!defaultAcceptImageSuffix.includes(suffix)) {
      msgWarn(`请上传${defaultAcceptImageSuffix.join()}类型的图片文件`);
      return false;
    }

    if (size >= fileSizeLimit * BYTES_IN_MB) {
      msgWarn(`图片大小不超过${fileSizeLimit}MB`);
      return false;
    }

    return true;
  }, []);

  return (
    <>
      <YTUpload
        maxCount={1}
        fileSizeLimit={fileSizeLimit}
        accept={defaultAcceptImageSuffix.join()}
        onSuccess={handleFileChange}
        beforeUpload={beforeUpload}
      >
        <Button
          icon={<UploadOutlined className="text-base" />}
          className="w-full"
        >
          上传图片
        </Button>
      </YTUpload>
      <div className="break-words text-sm text-description">
        图片最大500KB，支持jpg、jpeg、png格式
      </div>
    </>
  );
};
