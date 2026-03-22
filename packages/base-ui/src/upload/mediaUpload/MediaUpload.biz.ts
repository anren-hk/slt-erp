import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { UploadFile, YTUploadRef } from '@slt/upload-core';
import { UploadStatus } from '@slt/upload-core';
import { isEqual } from 'lodash-es';
import { msgSuccess, msgWarn } from '../../message/Message';
import {
  BYTES_IN_MB,
  defaultAcceptImageSuffix,
  defaultMaxCount,
  defaultMaxSingleSize,
  UploadTypeEnum,
} from '../constants';
import {
  getMIMEType,
  getSourceSuffix,
  getSupportType,
  handleJudgeIsVideo,
} from '../utils';
import type { MediaUploadProps } from './MediaUpload.types';
import type { ImageCropperRef } from '../../ImageCropper';
import type { CropOriginParams } from '../../ImageCropper/type';
import { useCheckImage } from '../checkImage/useCheckImage';
import { echoUploadImg } from '@slt/utils';
import type { NewUploadFile } from '../checkImage/type';
import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';

export const useMediaUpload = (props: MediaUploadProps) => {
  const {
    value: uploadFileList = [],
    uploadType = [UploadTypeEnum.Image],
    customUploadType,
    maxCount = defaultMaxCount,
    maxSingleSize = defaultMaxSingleSize,
    multiple = true,
    maxUploadVideoCount = 0,
    maxUploadVideoSize,
    showPasteArea = false,
    draggable = true,
    canCrop = false,
    readonly = false,
    checkAfterUpload = false,
    checkRules,
    onChange: onChangeProps,
    ...rest
  } = props;

  const uploadRef = useRef<YTUploadRef>(null);
  const uploadFileListRef = useRef<UploadFile[]>([]);
  const imageCropperRef = useRef<ImageCropperRef>(null);
  // 标记是否为内部更新
  const isInternalUpdateRef = useRef(false);

  const { getCheckedImageList } = useCheckImage();

  const maxUploadCount = maxCount + maxUploadVideoCount;
  const canUploadCount = maxUploadCount - uploadFileList.length;
  const disabled = canUploadCount === 0;

  /** 获取支持上传的具体类型 比如 jpg，jpeg，png */
  const supportUploadType = useMemo(() => {
    return getSupportType(uploadType, customUploadType);
  }, [customUploadType, uploadType]);

  const accept = useMemo(() => {
    return customUploadType ? customUploadType : getMIMEType(uploadType);
  }, [customUploadType, uploadType]);

  useEffect(() => {
    // 如果是内部更新，重置标记并跳过
    if (isInternalUpdateRef.current) {
      isInternalUpdateRef.current = false;
      return;
    }

    // 外部在请求获取完成后上传的信息后，value值变化，将初始的value给到 uploadFileListRef
    if (!isEqual(uploadFileList, uploadFileListRef.current)) {
      uploadFileListRef.current = uploadFileList;
      void handleVerifyImageList(uploadFileList);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uploadFileList]);

  const onChange = useCallback(
    (fileList: UploadFile[]) => {
      isInternalUpdateRef.current = true;
      onChangeProps?.(fileList);
    },
    [onChangeProps],
  );

  /**上传成功后校验图片类型、宽高比例、最大宽高、最小宽高、size最大限制、size最小限制；*/
  const handleVerifyImageList = useCallback(
    async (fileList: UploadFile[]) => {
      if (
        checkAfterUpload &&
        fileList.every((item) => item.status === UploadStatus.Done)
      ) {
        const {
          acceptSuffix = defaultAcceptImageSuffix,
          maxImageSize,
          minImageSize,
          whRatio,
          maxSize,
          minSize,
          ratioSpecificLimits,
        } = checkRules || {};
        const result = await getCheckedImageList(fileList, {
          acceptSuffix,
          whRatio,
          maxSize,
          minSize,
          maxImageSize,
          minImageSize,
          ratioSpecificLimits,
        });
        uploadFileListRef.current = result;
        onChange?.(result);
      }
    },
    [getCheckedImageList, checkRules, checkAfterUpload, onChange],
  );

  const validatorUpload = useCallback(
    (params: { file: File; showMsg?: boolean }): boolean => {
      const { file, showMsg = true } = params;
      const { size = 0, name = '' } = file || {};

      const isVideo = handleJudgeIsVideo(file);
      const suffix = getSourceSuffix(name);

      if (!supportUploadType.includes(suffix)) {
        showMsg && msgWarn('上传文件类型不合法');
        return false;
      }

      if (isVideo) {
        if (maxUploadVideoSize && size / BYTES_IN_MB >= maxUploadVideoSize) {
          showMsg && msgWarn(`视频大小不超过${maxUploadVideoSize}MB`);
          return false;
        }

        return true;
      } else {
        if (maxSingleSize && size >= maxSingleSize * BYTES_IN_MB) {
          showMsg && msgWarn(`图片大小不超过${maxSingleSize}MB`);
          return false;
        }
      }

      return true;
    },
    [maxSingleSize, maxUploadVideoSize, supportUploadType],
  );

  const handleBeforeUpload = useCallback(
    (fileList: File[]): File[] => {
      const msgList = [];
      let newFileList = [...fileList];

      /**图片、视频数量合计不超过maxCount */
      if (!maxUploadVideoCount) {
        const uploadedCount = uploadFileListRef.current?.length;
        if (maxCount > 0 && newFileList?.length + uploadedCount > maxCount) {
          newFileList = newFileList.slice(0, maxCount - uploadedCount);
          msgList.push(`上传文件数量不超过${maxCount}个,已自动过滤`);
        }
      } else {
        /**已上传图片总数 */
        const uploadedImgCount = uploadFileListRef.current?.filter((file) => {
          return !handleJudgeIsVideo(file);
        })?.length;

        /**已上传视频总数 */
        const uploadedVideoCount = uploadFileListRef.current?.filter((file) => {
          return handleJudgeIsVideo(file);
        })?.length;

        const imgFileList = newFileList?.filter((file) => {
          return !handleJudgeIsVideo(file);
        });

        const videoFileList = newFileList?.filter((file) => {
          return handleJudgeIsVideo(file);
        });

        /**图片数量不超过maxCount */
        if (maxCount > 0 && imgFileList?.length + uploadedImgCount > maxCount) {
          newFileList = imgFileList.slice(0, maxCount - uploadedImgCount);
          msgList.push(`上传图片数量不超过${maxCount}个,已自动过滤`);
        } else {
          newFileList = imgFileList;
        }

        /**视频数量不超过maxUploadVideoCount */
        if (
          maxUploadVideoCount > 0 &&
          videoFileList?.length + uploadedVideoCount > maxUploadVideoCount
        ) {
          newFileList = [
            ...newFileList,
            ...imgFileList.slice(0, maxUploadVideoCount - uploadedVideoCount),
          ];
          msgList.push(
            `上传视频数量不超过${maxUploadVideoCount}个，已自动过滤`,
          );
        } else {
          newFileList = [...newFileList, ...videoFileList];
        }
      }

      if (msgList?.length) {
        msgWarn(msgList?.join('；'), 5);
      }

      /**只有一个文件时 */
      if (newFileList?.length === 1) {
        const isValid = validatorUpload({ file: newFileList[0] });
        return isValid ? newFileList : [];
      } else {
        const result = newFileList.filter((item) =>
          validatorUpload({ file: item, showMsg: false }),
        );
        if (result?.length !== newFileList?.length) {
          let text = '文件';
          if (uploadType.length === 1) {
            text = uploadType[0] === UploadTypeEnum.Image ? '图片' : '视频';
          }

          msgWarn(`已自动过滤不符合类型或大小的${text}`, 5);
        }
        return result;
      }
    },
    [maxCount, maxUploadVideoCount, uploadType, validatorUpload],
  );

  const handleUpload = useCallback(
    async (files: File[]) => {
      let fileList: File[] = files;
      if (!multiple) {
        const firstFile = files[0];
        if (firstFile) {
          fileList = [firstFile];
        } else {
          fileList = [];
        }
      }

      const filteredFileList = handleBeforeUpload(fileList);
      if (filteredFileList?.length) {
        const list =
          await uploadRef.current?.uploadFilesWithCheck(filteredFileList);
        if (list?.length) {
          uploadFileListRef.current = [...uploadFileListRef.current, ...list];
          onChange?.(uploadFileListRef.current);
        }
      }
    },
    [multiple, handleBeforeUpload, onChange],
  );

  const handleFileChange = useCallback(
    ({ file }: { file: UploadFile }) => {
      uploadFileListRef.current = uploadFileListRef.current.map((item) => {
        return item.uid === file.uid ? { ...file } : item;
      });
      onChange?.(uploadFileListRef.current);
      void handleVerifyImageList(uploadFileListRef.current);
    },
    [handleVerifyImageList, onChange],
  );

  const handleRemoveFile = useCallback(
    (file: UploadFile) => {
      const newFileList = uploadFileListRef.current.filter(
        (item) => item.uid !== file.uid,
      );
      uploadFileListRef.current = newFileList;
      onChange?.(newFileList);
    },
    [onChange],
  );

  const handleFileExceedSizeLimit = () => {
    msgWarn('文件大小超出限制');
  };

  const onSortEnd = ({ active, over }: DragEndEvent) => {
    const activeIndex = uploadFileList.findIndex(
      (record) => record.uid === active?.id,
    );
    const overIndex = uploadFileList.findIndex(
      (record) => record.uid === over?.id,
    );
    uploadFileListRef.current = arrayMove(
      [...uploadFileList],
      activeIndex,
      overIndex,
    );

    onChange?.(uploadFileListRef.current);
  };

  /**裁剪回调 */
  const handleCropCallback = (result: CropOriginParams) => {
    const { uid, url } = result;
    const newFileList = uploadFileListRef.current.map((item: NewUploadFile) => {
      if (item.uid === uid) {
        item.url = url;
        item.checkedInfo = undefined;
        item.isCorrected = false;

        //TODO
        if (item?.response?.data) {
          item.response.data = url;
        }
      }

      return item;
    });
    msgSuccess('保存成功');
    uploadFileListRef.current = newFileList;
    onChange?.(newFileList);
    void handleVerifyImageList(newFileList);
  };

  const handleAddFilesByUrl = useCallback(
    (urlList: string[]) => {
      const newFileList = [
        ...uploadFileList,
        ...urlList.slice(0, canUploadCount).map((url) => echoUploadImg(url)),
      ] as UploadFile[];

      uploadFileListRef.current = newFileList;

      onChange?.(newFileList);

      void handleVerifyImageList(newFileList);
    },
    [canUploadCount, handleVerifyImageList, onChange, uploadFileList],
  );

  return {
    ...rest,
    disabled,
    readonly,
    uploadFileList,
    uploadRef,
    supportUploadType,
    accept,
    maxSingleSize,
    canUploadCount,
    multiple,
    showPasteArea,
    draggable,
    canCrop,
    imageCropperRef,
    checkRules,
    handleUpload,
    handleRemoveFile,
    handleFileChange,
    handleFileExceedSizeLimit,
    onSortEnd,
    handleCropCallback,
    handleAddFilesByUrl,
  };
};
