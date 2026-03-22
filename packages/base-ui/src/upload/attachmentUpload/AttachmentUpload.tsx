import type { AttachmentUploadProps } from './types';
import { useAttachmentUpload } from './useAttachmentUpload';
import { Button, Flex, Typography } from 'antd';
import { YTUpload } from '../ytUpload/YTUpload';
import { AttachmentInfoView } from './AttachmentInfoView';
import { SelectUpload as DragUploadAttachment } from '../mediaUpload/components/selectUpload/SelectUpload';
import React from 'react';

const { Text, Link, Paragraph } = Typography;

/**
 * @Desc: 附件上传组件
 * @author 安仁
 */
export const AttachmentUpload = (props: AttachmentUploadProps) => {
  const {
    uploadFileItemList,
    maxSingleSize,
    maxCount,
    description,
    needDescription = true,
    multiple = true,
    accept,
    uploadRef,
    disabled,
    isView = false,
    showCount = true,
    uploadStyle = 'button',
    handleDrop,
    handleFileChange,
    handleClipboardUpload,
    handleFileExceedSizeLimit,
    isRetainOriginalFileName = false,
    ...rest
  } = useAttachmentUpload(props);

  const getDropDescriptionContent = () => {
    let countContent;
    let descriptionContent;
    if (showCount && uploadFileItemList?.length > 0 && !isView) {
      countContent = (
        <Text key="count" className="w-[100px]">
          已上传<Link>{uploadFileItemList.length}</Link>个，
        </Text>
      );
    }

    if (needDescription && !isView) {
      if (!description) {
        descriptionContent = (
          <Text key="description" className="text-text-quaternary">
            {`上传限制：单文件≤${maxSingleSize}M，支持Word、Excel、PDF、PNG、JPG、JPEG格式，最多可上传${maxCount}个附件。`}
          </Text>
        );
      } else if (typeof description === 'string') {
        descriptionContent = (
          <Text key="description" className="text-text-quaternary">
            {description}
          </Text>
        );
      } else {
        descriptionContent = React.cloneElement(description, {
          key: 'description',
        });
      }
    }

    if ((showCount || needDescription) && !isView) {
      return (
        <Paragraph className="mb-xs mt-xxs">
          {countContent}
          {descriptionContent}
        </Paragraph>
      );
    }

    return null;
  };

  const UploadContent =
    uploadStyle === 'drop' ? (
      <Flex align="center">
        {!isView && uploadFileItemList?.length < maxCount ? (
          <DragUploadAttachment
            uploadPlaceholder="拖拽/点击上传附件"
            onUpload={(files, rejections) =>
              handleDrop(files, rejections || [])
            }
          />
        ) : null}
      </Flex>
    ) : (
      <Flex vertical>
        {!isView && uploadFileItemList?.length < maxCount ? (
          <div style={{ height: 84 }}>
            <DragUploadAttachment
              accept={accept}
              noClick={false}
              disabled={disabled}
              multiple={multiple}
              onUpload={(files, rejections) =>
                handleDrop(files, rejections || [])
              }
              uploadPlaceholder="附件上传"
              extraElementRender={() => (
                <Button
                  type="text"
                  className="h-full w-full"
                  disabled={disabled}
                  onClick={handleClipboardUpload}
                >
                  剪贴板上传
                </Button>
              )}
            />
          </div>
        ) : null}
      </Flex>
    );

  return (
    <>
      <div {...rest}>
        {getDropDescriptionContent()}
        <div style={{ width: '100%' }}>
          {uploadFileItemList?.length > 0 ? (
            <AttachmentInfoView
              uploadFileItemList={uploadFileItemList}
              uploadStyle={uploadStyle}
              uploadComponent={UploadContent}
            />
          ) : null}
          {uploadFileItemList?.length === 0 ? UploadContent : null}
        </div>
      </div>
      <YTUpload
        ref={uploadRef}
        accept={Object.values(accept).flat().join(',')}
        multiple={multiple}
        maxCount={maxCount}
        fileSizeLimit={maxSingleSize}
        onProgress={handleFileChange}
        onSuccess={handleFileChange}
        onFail={handleFileChange}
        onFileExceedSizeLimit={handleFileExceedSizeLimit}
        isRetainOriginalFileName={isRetainOriginalFileName}
      />
    </>
  );
};
