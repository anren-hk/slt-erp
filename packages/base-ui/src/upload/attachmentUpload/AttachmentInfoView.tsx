import { Flex, Space } from 'antd';
import { useMemo } from 'react';
import { FileUploadItem } from './uploadItem/FileUploadItem';
import { ImageUploadItem } from './uploadItem/ImageUploadItem';
import type { AttachmentInfoViewProps } from './types';
import { DropFileUploadItem } from './uploadItem/DropFileUploadItem';

export const AttachmentInfoView = (props: AttachmentInfoViewProps) => {
  const { uploadFileItemList, uploadStyle, uploadComponent } = props;
  const fileList = useMemo(() => {
    return uploadFileItemList.filter(
      (item) => !item.file.type.startsWith('image'),
    );
  }, [uploadFileItemList]);

  const imageList = useMemo(() => {
    return uploadFileItemList.filter((item) =>
      item.file.type.startsWith('image'),
    );
  }, [uploadFileItemList]);

  if (uploadStyle === 'drop') {
    return (
      <Flex vertical className="py-sm">
        {uploadFileItemList?.length > 0 ? (
          <Space className="flex-wrap">
            {uploadFileItemList.map((item) => (
              <DropFileUploadItem
                {...item}
                key={item.file.uid || item.file.url}
              />
            ))}
          </Space>
        ) : null}
      </Flex>
    );
  }

  return (
    <div className="py-sm">
      {fileList?.length > 0 ? (
        <Flex vertical>
          {fileList.map((item) => (
            <FileUploadItem {...item} key={item.file.uid || item.file.url} />
          ))}
        </Flex>
      ) : null}

      <Flex wrap="wrap" gap="small" align="center">
        {imageList.length > 0
          ? imageList.map((item) => (
              <ImageUploadItem {...item} key={item.file.uid || item.file.url} />
            ))
          : null}
        {uploadComponent}
      </Flex>
    </div>
  );
};
