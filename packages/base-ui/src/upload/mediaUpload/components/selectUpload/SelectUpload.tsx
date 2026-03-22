import type { Accept, DropzoneOptions, FileRejection } from 'react-dropzone';
import { PlusOutlined } from '@ant-design/icons';
import { useStyles } from './SelectUpload.style';
import {
  DropUpload,
  type DropUploadRef,
} from '../../../components/dropUpload/DropUpload';
import { Button, Flex } from 'antd';
import { useMemo, useRef } from 'react';

export type SelectUploadProps = {
  /** 是否允许上传 */
  disabled?: boolean;
  /** 当复制的时候之后，上传复制的所有文件 */
  onUpload: (fileList: File[], fileRejections?: FileRejection[]) => void;
  uploadPlaceholder: string;
  clipboardUpload?: JSX.Element;
  /** 额外选择元素 */
  extraElementRender?: (data: {
    disabled?: boolean;
    accept?: string[];
    onAddFilesByUrl?: (urlList: string[]) => void;
  }) => JSX.Element;
  /** 添加文件通过url */
  onAddFilesByUrl?: (urlList: string[]) => void;
} & DropzoneOptions;

export const SelectUpload = (props: SelectUploadProps) => {
  const { styles, cx } = useStyles();
  const {
    disabled,
    onUpload,
    uploadPlaceholder,
    clipboardUpload,
    extraElementRender,
    onAddFilesByUrl,
    ...restOptions
  } = props;

  const uploadRef = useRef<DropUploadRef>(null);

  const acceptArray = useMemo(() => {
    return Object.values(restOptions.accept || {}).flat();
  }, [restOptions.accept]);

  return (
    <div className={cx(styles.upload_wrapper, 'group')}>
      <DropUpload
        ref={uploadRef}
        disabled={disabled}
        noClick={false}
        onDrop={onUpload}
        className={cx(
          'h-full w-full',
          styles.drop_upload,
          disabled ? styles.drop_upload_disabled : '',
        )}
        {...restOptions}
      >
        <div className={styles.upload_entry}>
          <PlusOutlined className={styles.upload_entry_icon} />
          <span className={styles.upload_entry_text}>{uploadPlaceholder}</span>
        </div>
      </DropUpload>
      {clipboardUpload || extraElementRender ? (
        <div
          className={cx(
            styles.upload_mask_wrapper,
            styles.upload_mask_btn,
            'group-hover:block',
          )}
        >
          <Flex vertical className={styles.upload_mask}>
            <Flex justify="center" align="center" flex={1}>
              <Button
                className="h-full w-full border-none hover:!bg-primary-bg"
                disabled={disabled}
                onClick={() => uploadRef.current?.open()}
              >
                本地上传
              </Button>
            </Flex>
            {extraElementRender ? (
              <>
                <div className="border-t border-solid border-border" />
                <Flex justify="center" align="center" flex={1}>
                  {extraElementRender({
                    disabled,
                    accept: acceptArray,
                    onAddFilesByUrl,
                  })}
                </Flex>
              </>
            ) : null}
            {clipboardUpload ? (
              <>
                <div className="border-t border-solid border-border" />
                <Flex justify="center" align="center" flex={1}>
                  {clipboardUpload}
                </Flex>
              </>
            ) : null}
          </Flex>
        </div>
      ) : null}
    </div>
  );
};
