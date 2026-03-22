import { UploadStatus } from '@slt/upload-core';
import { Flex, Progress, Space, Typography } from 'antd';
import {
  DeleteOutlined,
  DownloadOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import type { FileUploadItemProps } from '../types';
import { useFileUploadItem } from './useFileUploadItem';
import { createStyles } from 'antd-style';
import { getFileIcon } from '../../utils';
import { downloadFileByBlob } from '@slt/utils';

export const FileUploadItem = (props: FileUploadItemProps) => {
  const {
    file,
    percent,
    percentStatus,
    isView = false,
    onClickRemoveFile,
  } = useFileUploadItem(props);
  const { styles } = useStyles();

  const handlePreview = () => {
    window.open(file.url, '_blank');
  };

  const handleDownload = () => {
    if (!file.url) {
      return;
    }

    void downloadFileByBlob(file.url, file.name);
  };

  // NOTE:文件上传进度直接从0到100，所以这里没有url就返回null，不触发进度条
  if (!file.url) {
    return null;
  }

  return (
    <Flex vertical className={styles.upload_file_item}>
      <Flex className={styles.upload_file_item_info} align="center">
        {getFileIcon(file)}
        <Typography.Text className="max-w-[400px] px-xs">
          {file?.name}
        </Typography.Text>
        <Space size={16} className="ml-base">
          {file.type?.includes('/pdf') ? (
            <Flex className={styles.file_icon} onClick={handlePreview}>
              <EyeOutlined />
            </Flex>
          ) : null}
          <Flex onClick={handleDownload} className={styles.file_icon}>
            <DownloadOutlined />
          </Flex>
          {!isView ? (
            <Flex onClick={onClickRemoveFile} className={styles.file_icon}>
              <DeleteOutlined />
            </Flex>
          ) : null}
        </Space>
      </Flex>
      {file.status && file.status !== UploadStatus.Done ? (
        <Progress
          className="max-w-md"
          percent={percent}
          type="line"
          status={percentStatus}
        />
      ) : null}
    </Flex>
  );
};

const useStyles = createStyles(({ cx, token, css }) => {
  const file_icon = cx(css`
    color: ${token.colorPrimaryText};
    display: none;
    cursor: pointer;
    font-size: ${token.fontSizeHeading5}px;
    &:hover {
      color: ${token.colorPrimaryTextActive};
    }
  `);

  return {
    upload_file_item: css`
      margin-bottom: 4px;
    `,
    upload_file_item_info: css`
      width: fit-content;
      padding: 2px 4px;
      &:hover {
        background-color: #e6f4ff;
        .${file_icon} {
          display: flex;
        }
      }
    `,
    file_icon,
  };
});
