import { Flex } from 'antd';
import type { FileUploadItemProps } from '../types';
import { Image } from '../../../image/Image';
import { createStyles } from 'antd-style';
import {
  CloseCircleFilled,
  DownloadOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { getFileIcon } from '../../utils';
import { downloadFile } from '@slt/utils';

export const DropFileUploadItem = (props: FileUploadItemProps) => {
  const { file, isView, onRemove } = props;
  const { styles } = useStyles();

  const handlePreview = () => {
    window.open(file.url, '_blank');
  };

  const handleDownload = () => {
    if (!file.url) {
      return;
    }

    downloadFile(file.url, file.name);
  };

  if (!file.url) {
    return null;
  }

  return (
    <Flex className={styles.upload_image_item}>
      {!isView ? (
        <div className={styles.popconfirm_style}>
          <CloseCircleFilled onClick={() => onRemove?.(file)} />
        </div>
      ) : null}
      {file.type.startsWith('image') ? (
        <Image src={file.url} width={72} height={72} />
      ) : (
        <>
          <Flex
            align="center"
            justify="center"
            className="overlay h-full w-full"
          >
            <Flex className="overlay_info" align="center" justify="center">
              {file.type?.includes('/pdf') ? (
                <Flex onClick={handlePreview}>
                  <EyeOutlined />
                  预览
                </Flex>
              ) : (
                <Flex onClick={handleDownload}>
                  <DownloadOutlined />
                  下载
                </Flex>
              )}
            </Flex>
          </Flex>
          <Flex
            align="center"
            justify="center"
            className="file_item h-full w-full"
          >
            {getFileIcon(file, true)}
          </Flex>
        </>
      )}
    </Flex>
  );
};

const useStyles = createStyles(({ cx, token, css }) => {
  const popconfirm_style = cx(css`
    position: absolute;
    top: -8px;
    right: -8px;
    z-index: 10;
    display: none;
    cursor: pointer;
    color: ${token.colorError};
    font-size: ${token.sizeMD}px;
  `);

  return {
    upload_image_item: css`
      position: relative;
      width: 84px;
      height: 84px;
      border-radius: 6px;
      padding: 6px;
      border: 1px solid ${token.colorBorder};
      &:hover {
        .${popconfirm_style} {
          display: flex;
        }
        .overlay {
          opacity: 1; /* 鼠标移入时显示 */
        }
      }

      .overlay {
        background-color: rgba(0, 0, 0, 0.5);
        width: 72px;
        height: 72px;
        position: absolute;
        top: 6px;
        left: 6px;
        opacity: 0; /* 默认隐藏 */
        color: ${token.colorWhite};
        font-size: 12px;
        transition: opacity 0.3s;
        cursor: pointer;
        .overlay_info {
          span {
            margin-inline-end: 4px;
          }
        }
      }

      .file_item {
        &:hover {
          background-color: ${token.colorBgMask};
        }
        span {
          font-size: 32px;
          line-height: 40px;
        }
      }
    `,
    popconfirm_style,
  };
});
