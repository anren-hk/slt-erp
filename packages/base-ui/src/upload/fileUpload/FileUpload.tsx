import type { FileUploadProps } from './FileUpload.types';
import { useFileUpload } from './FileUpload.biz';
import { InboxOutlined } from '@ant-design/icons';
import { Typography } from 'antd';
import { DropUpload } from '../components/dropUpload/DropUpload';
import { YTUpload } from '../ytUpload/YTUpload';
import { useStyles } from './FileUpload.style';
import { UploadFileItem } from './uploadFileItem/UploadFileItem';
import { useMemo } from 'react';

export const FileUpload = (props: FileUploadProps) => {
  const { styles, cx } = useStyles();
  const { tipsSlot } = props;
  const {
    uploadFileItemList,
    uploadInfo,
    maxSingleSize,
    maxCount = 1,
    multiple = false,
    accept,
    uploadRef,
    disabled,
    handleDrop,
    handleFileChange,
    handleFileExceedSizeLimit,
  } = useFileUpload(props);

  const dropUploadAccept = useMemo((): Record<string, string[]> => {
    return (
      Object.assign({}, ...uploadInfo.map((val) => val?.accept || {})) || {}
    );
  }, [uploadInfo]);

  return (
    <>
      <div className={styles.file_upload}>
        {uploadFileItemList?.map((item) => {
          return <UploadFileItem {...item} key={item.key} />;
        })}
        <DropUpload
          className={styles.drop_upload}
          accept={dropUploadAccept}
          noClick={false}
          disabled={disabled}
          onDrop={handleDrop}
        >
          <div
            className={cx(
              styles.upload_entry,
              disabled ? styles.upload_entry_disabled : '',
            )}
          >
            <div className={styles.upload_icon}>
              <InboxOutlined />
            </div>

            {!tipsSlot ? (
              <div>
                将文件拖拽至此区域，或{' '}
                <Typography.Link
                  className={disabled ? styles.upload_entry_disabled : ''}
                >
                  点击添加
                </Typography.Link>
              </div>
            ) : (
              tipsSlot
            )}
          </div>
        </DropUpload>
      </div>
      <YTUpload
        ref={uploadRef}
        accept={accept}
        multiple={multiple}
        maxCount={maxCount}
        fileSizeLimit={maxSingleSize}
        onProgress={handleFileChange}
        onSuccess={handleFileChange}
        onFail={handleFileChange}
        onFileExceedSizeLimit={handleFileExceedSizeLimit}
      />
    </>
  );
};
