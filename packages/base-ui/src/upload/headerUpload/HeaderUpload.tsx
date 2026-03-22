import React, { useMemo } from 'react';
import { Flex } from 'antd';
import { Image } from '../../image/Image';
import { CameraOutlined, UserOutlined } from '@ant-design/icons';
import { useMediaUpload } from '../mediaUpload/MediaUpload.biz';
import { YTUpload } from '../ytUpload/YTUpload';
import type { HeaderUploadProps } from './HeaderUpload.types';
import { useDropzone } from 'react-dropzone';
import { msgError } from '../../message/Message';

const textStyle = 'text-[24px] text-white';

export const HeaderUpload = (props: HeaderUploadProps) => {
  const { accountName = '', headerSize = 64, onSuccess, ...restProps } = props;
  const {
    uploadFileList,
    uploadRef,
    maxSingleSize,
    canUploadCount,
    acceptSuffix,
    handleUpload,
    handleFileChange,
    handleFileExceedSizeLimit,
  } = useMediaUpload({
    ...restProps,
    maxCount: 2, // 上传数量限制为2，用后一张覆盖前一张
    multiple: false,
    showPasteArea: false,
    draggable: false,
    customUploadType: {
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
    },
  });

  const uploadFile = uploadFileList[0];
  /** 账号名最后两个字 */
  const lastTwoName = useMemo(
    () => accountName.slice(accountName.length - 2),
    [accountName],
  );
  /** 头像宽高 */
  const commonSize = useMemo(
    () => ({ width: headerSize, height: headerSize }),
    [headerSize],
  );

  const { getRootProps, getInputProps } = useDropzone({
    noClick: false,
    noDrag: true,
    onDrop: (files) => {
      handleUpload(files[0] ? [files[0]] : []);
    },
  });

  return (
    <>
      <div
        {...getRootProps()}
        style={commonSize}
        className="relative overflow-hidden rounded-full"
      >
        <input {...getInputProps()} />
        {uploadFile?.url ? (
          <Flex justify="center" align="center" style={commonSize}>
            <Image
              width={headerSize}
              className="object-cover"
              preview={false}
              src={uploadFile.url}
            />
          </Flex>
        ) : (
          <Flex
            align="center"
            justify="center"
            className={`${textStyle} h-full w-full bg-[#bfbfbf]`}
          >
            <UserOutlined />
          </Flex>
        )}
        <Flex
          align="center"
          justify="center"
          style={{ background: 'rgba(29, 33, 41, 0.6)' }}
          className={`absolute left-0 top-0 h-full w-full cursor-pointer rounded-full opacity-0 hover:opacity-100 ${textStyle}`}
        >
          <CameraOutlined />
        </Flex>
      </div>

      <YTUpload
        ref={uploadRef}
        maxCount={canUploadCount}
        accept={acceptSuffix}
        fileSizeLimit={maxSingleSize}
        onProgress={handleFileChange}
        onSuccess={(params) => {
          onSuccess?.(params);
          handleFileChange(params);
        }}
        onFail={(params) => {
          msgError('上传失败');
          handleFileChange(params);
        }}
        onFileExceedSizeLimit={handleFileExceedSizeLimit}
      />
    </>
  );
};
