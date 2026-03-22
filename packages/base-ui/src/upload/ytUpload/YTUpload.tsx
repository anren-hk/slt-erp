import type {
  EnhancedFile,
  UploadFile,
  YTUploadProps,
  YTUploadRef,
} from '@slt/upload-core';
import {
  OneMB,
  UploadAction,
  UploadStatus,
  useYTUploadCore,
} from '@slt/upload-core';
import Upload from 'antd/es/upload/Upload';
import type {
  UploadFile as UploadFileFromAntd,
  UploadFileStatus,
} from 'antd/es/upload/interface';
import type { PropsWithChildren, Ref } from 'react';
import { forwardRef, useCallback, useMemo } from 'react';
import styles from './YTUpload.module.less';

/**
 * 将 YTUpload 的上传状态转换为 Antd Upload 的上传状态
 * @param status 上传状态
 * @returns Antd Upload 组件的上传状态
 */
const getAntdUploadStatusByYTUploadStatus = (
  status: UploadStatus,
): UploadFileStatus => {
  switch (status) {
    case UploadStatus.Pending:
    case UploadStatus.Uploading: {
      return 'uploading';
    }
    case UploadStatus.Error:
    case UploadStatus.Canceled:
    case UploadStatus.Timeout: {
      return 'error';
    }
    case UploadStatus.Done: {
      return 'done';
    }
    default: {
      return 'error';
    }
  }
};

/**
 * @author chenfeng
 * @date 2023/05/05
 * @description 通用上传组件
 */
export const YTUpload = forwardRef<
  YTUploadRef,
  PropsWithChildren<YTUploadProps>
>((props: PropsWithChildren<YTUploadProps>, ref: Ref<YTUploadRef>) => {
  const {
    children,
    className,
    style,
    accept,
    multiple,
    maxCount,
    directory,
    fileSizeLimit,
    onFileExceedSizeLimit,
    showUploadList,
    uploadDestinationResCode,
    onUploadStart,
    triggerManually,
    uploadScene,
    beforeUpload,
    enableDrag,
    onChange,
    onRemove,
    disabled,
  } = props;

  const {
    needRedux,
    uploadQueueRef,
    countRef,
    waitForTriggerManuallyFilesRef,
    formRef,
    dispatch,
    antdUploadWrapperRef,
    uploadFilesForAntd,
    uploadFilesForAntdRef,
    getRootProps,
    setUploadFilesForAntd,
    checkFilesType,
    onClickInputWrapper,
    renderInput,
    onBeforeAntdUpload,
  } = useYTUploadCore(props, ref);

  const handleAntdUploadChange = useCallback(
    async (info: {
      file: UploadFileFromAntd;
      fileList: UploadFileFromAntd[];
    }) => {
      const { file, fileList } = info;

      if (file.status === 'removed') {
        // 从上传列表中移除
        setUploadFilesForAntd((prevFiles) => {
          const result = prevFiles.filter((item) => item.uid !== file.uid);
          return result as UploadFile[];
        });
        return;
      }

      if (fileList.length === 0) {
        setUploadFilesForAntd([]);
        return;
      }

      if (
        !file.name.startsWith('.') &&
        !file.url &&
        !file.status &&
        beforeUpload
      ) {
        const result = await beforeUpload(
          file as unknown as File,
          fileList as unknown as File[],
        );
        if (!result) {
          return;
        }
      }

      // 因为 Upload 组件在选择完文件之后，会根据所选择的文件个数依次调用 onChange 回调，
      // 因此需要进行计数，在单次所选择的文件的 onChange 回调都已经完成之后再来统一处理
      countRef.current = countRef.current + 1;

      // 这里在比较的时候，还是需要将完整文件列表的长度与 count 进行比较

      // 需要过滤掉 fileList 中已经有 url 的文件
      // 因为存在前面的文件还没有上传完，就开始新一次上传的情况，而这种情况下，未上传完的文件没有 url，但是 status 为 uploading，所以需要判断 status 为 undefined 来拿到真正需要开始上传的文件
      const targetLength = fileList.filter(
        (item) => item.url === undefined && item.status === undefined,
      ).length;

      if (countRef.current === targetLength) {
        // 过滤掉 隐藏文件和已经上传过的文件
        let filteredFileList = fileList.filter(
          (fileItem: UploadFileFromAntd) => {
            return (
              !fileItem.name.startsWith('.') &&
              !fileItem.url &&
              !fileItem.status
            );
          },
        );

        let filesApproved: EnhancedFile[] = filteredFileList.map(
          (item: UploadFileFromAntd) => {
            return {
              file: item.originFileObj as File,
              type: item.type ?? '',
              uid: item.uid,
            };
          },
        );

        filesApproved = checkFilesType(filesApproved);

        const tempFileList: UploadFileFromAntd<any>[] = [];
        filesApproved.forEach((item) => {
          const target = filteredFileList.find(
            (antdFile) => antdFile.uid === item.uid,
          );
          if (target) {
            tempFileList.push(target);
          }
        });
        filteredFileList = [...tempFileList];

        if (fileSizeLimit) {
          // 从 files 中遍历文件，如果有大小超过了限制的，则调用 onFileExceedSizeLimit
          const originFiles = filteredFileList.map(
            (file) => file.originFileObj,
          ) as File[];

          filteredFileList.forEach((file) => {
            if (file.size != undefined && file.originFileObj) {
              const sizeInvalid = file.size > fileSizeLimit * OneMB;
              if (sizeInvalid) {
                onFileExceedSizeLimit?.({
                  file: file.originFileObj,
                  files: originFiles,
                  fileSize: file.size,
                });
              }
            }
          });
        }

        // 从 files 中筛选出文件大小没有超过限制的部分
        const validFiles = filteredFileList.filter((file) => {
          // 如果 fileSizeLimit 为 false 或 undefined，则不进行文件大小的筛选
          return !fileSizeLimit || (file.size ?? 0) <= fileSizeLimit * OneMB;
        });

        // 将 validFiles 转换为 UploadFile 的集合
        const uploadFiles = validFiles
          .map((file) => {
            if (file.originFileObj && file.type && file.size != undefined) {
              const uploadFile: UploadFile = {
                originFileObj: file.originFileObj,
                uid: file.uid,
                status: UploadStatus.Pending,
                type: file.type,
                name: file.name,
                size: file.size,
              };
              return uploadFile;
            } else {
              return undefined;
            }
          })
          .filter((a) => a !== undefined) as UploadFile[];
        setUploadFilesForAntd((prev) => {
          if (!maxCount || maxCount === 1) {
            showUploadList && onChange?.(uploadFiles);
            return uploadFiles;
          } else {
            const result = [...prev, ...uploadFiles];
            showUploadList && uploadFiles.length > 0 && onChange?.(result);
            return result as UploadFile[];
          }
        });

        // 将 validFiles 加入上传队列
        if (uploadFiles.length > 0) {
          onUploadStart?.(uploadFiles);
          if (needRedux) {
            dispatch?.(
              UploadAction.appendFiles({
                scene: uploadScene,
                files: uploadFiles,
              }),
            );
          }
          if (!triggerManually) {
            uploadQueueRef.current?.addFiles?.({
              files: uploadFiles,
              uploadDestinationResCode,
            });
          } else {
            waitForTriggerManuallyFilesRef.current = uploadFiles;
          }
        }

        // 这一步很重要，确保下次还能正常的上传
        countRef.current = 0;
      }
    },
    [
      beforeUpload,
      countRef,
      setUploadFilesForAntd,
      checkFilesType,
      fileSizeLimit,
      onFileExceedSizeLimit,
      maxCount,
      showUploadList,
      onChange,
      onUploadStart,
      needRedux,
      triggerManually,
      dispatch,
      uploadScene,
      uploadQueueRef,
      uploadDestinationResCode,
      waitForTriggerManuallyFilesRef,
    ],
  );

  const fileListToAntd = useMemo((): UploadFileFromAntd[] => {
    return uploadFilesForAntd.map((file: UploadFile) => {
      return {
        name: file.name,
        uid: file.uid,
        url: file.url,
        status: getAntdUploadStatusByYTUploadStatus(file.status),
      };
    }) as UploadFileFromAntd[];
  }, [uploadFilesForAntd]);

  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const uploadProps: UploadProps = useMemo(() => {
    return {
      showUploadList,
      multiple,
      accept,
      maxCount,
      beforeUpload: onBeforeAntdUpload,
      onChange: handleAntdUploadChange,
      directory,
      fileList: fileListToAntd,
      disabled,
      onRemove: (file: UploadFileFromAntd) => {
        const result = uploadFilesForAntdRef.current?.filter(
          (item) => item.uid !== file.uid,
        );
        if (result) {
          showUploadList && onChange?.(result);
          showUploadList && onRemove?.(file.uid);
        }
      },
    };
  }, [
    showUploadList,
    multiple,
    accept,
    maxCount,
    onBeforeAntdUpload,
    handleAntdUploadChange,
    directory,
    fileListToAntd,
    disabled,
    uploadFilesForAntdRef,
    onChange,
    onRemove,
  ]);

  const renderContent = useMemo(() => {
    return showUploadList ? (
      <div
        ref={antdUploadWrapperRef}
        className={`${className ?? ''} ${styles.antdWrapper}`}
        style={style}
      >
        <Upload {...uploadProps}>{children}</Upload>
      </div>
    ) : (
      <div onClick={onClickInputWrapper} className={className} style={style}>
        {children}
        <form ref={formRef}>{renderInput}</form>
      </div>
    );
  }, [
    antdUploadWrapperRef,
    children,
    className,
    formRef,
    onClickInputWrapper,
    renderInput,
    showUploadList,
    style,
    uploadProps,
  ]);

  if (enableDrag === undefined) {
    // 如果需要显示上传列表，就直接使用 antd 的 Upload 组件，否则使用 input
    return renderContent;
  } else {
    return (
      <div {...getRootProps()} className={className}>
        {renderContent}
      </div>
    );
  }
});
