import { UploadStatus } from '@slt/upload-core';
import { Progress } from 'antd';
import { DeleteOutlined, PaperClipOutlined } from '@ant-design/icons';
import type { UploadFileItemProps } from './UploadFileItem.types';
import { useUploadFileItem } from './UploadFileItem.biz';
import { useStyles } from './UploadFileItem.style';

export const UploadFileItem = (props: UploadFileItemProps) => {
  const { file, percent, percentStatus, onClickRemoveFile } =
    useUploadFileItem(props);
  const { styles } = useStyles();
  return (
    <div className={styles.upload_file_item}>
      <div className={styles.file_content}>
        <div className={styles.file_icon}>
          <PaperClipOutlined />
        </div>
        <div className={styles.file_path}>{file?.name}</div>
        <div onClick={onClickRemoveFile} className={styles.file_del}>
          <DeleteOutlined />
        </div>
      </div>
      {file.status !== UploadStatus.Done ? (
        <Progress percent={percent} type="line" status={percentStatus} />
      ) : null}
    </div>
  );
};
