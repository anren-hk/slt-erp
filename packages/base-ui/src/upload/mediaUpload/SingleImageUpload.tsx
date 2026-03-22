import { useMediaUpload } from './MediaUpload.biz';
import type { MediaUploadProps } from './MediaUpload.types';
import { YTUpload } from '../ytUpload/YTUpload';
import {
  DropUpload,
  type DropUploadRef,
} from '../components/dropUpload/DropUpload';
import {
  CloseCircleFilled,
  EyeOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { Button, Flex, Popover, Typography } from 'antd';
import { Image } from '../../image/Image';
import {
  cloneElement,
  useCallback,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import { createStyles } from 'antd-style';
import type { UploadFile } from '@slt/upload-core';
import type { ImageCheckedInfo } from '../checkImage/type';
import type { Accept } from 'react-dropzone';
import { msgWarn } from '../../message/Message';
import { getFileListByClipboard } from '../utils';
import { ImageCropper } from '../../ImageCropper';
import { defaultAcceptImageSuffix } from '../constants';
import { CropperPanelType } from '../../ImageCropper/data';
import { twMerge } from 'tailwind-merge';

export const SingleImageUpload = (
  props: MediaUploadProps & {
    imageSize?: number | { width: number; height: number };
    imagePlaceholder?: ReactNode;
    noClick?: boolean;
    deleteIcon?: ReactNode;
    onCustomDelete?: (file: UploadFile) => void;
  },
) => {
  const params = useMediaUpload(props);

  const dropUploadRef = useRef<DropUploadRef>(null);

  const {
    imageSize = 24,
    imagePlaceholder = <UploadOutlined className="text-primary" />,
    noClick = false,
    deleteIcon = (
      <CloseCircleFilled className="absolute right-[-3px] top-[-3px] cursor-pointer text-[10px] text-black/60" />
    ),
    onCustomDelete,
  } = props;

  const { boxWidth, boxHeight } = useMemo(() => {
    if (typeof imageSize === 'number') {
      return { boxWidth: imageSize, boxHeight: imageSize };
    } else {
      return { boxWidth: imageSize.width, boxHeight: imageSize.height };
    }
  }, [imageSize]);

  const {
    disabled,
    readonly,
    uploadFileList,
    uploadRef,
    maxSingleSize,
    canUploadCount,
    supportUploadType,
    canCrop,
    imageCropperRef,
    checkRules,
    handleUpload,
    handleFileChange,
    handleFileExceedSizeLimit,
    handleRemoveFile,
    extraElementRender,
    accept,
    handleCropCallback,
    handleAddFilesByUrl,
  } = params;

  const file = uploadFileList[0] as UploadFile & ImageCheckedInfo;

  const { uid, url, checkedInfo, isCorrected } = file ?? {};
  const {
    result: checkedResult = true,
    errorList: checkedErrorList = [],
    defaultActiveKey = CropperPanelType.Size,
  } = checkedInfo || {};

  const { styles } = useStyle();

  const acceptArray = useMemo(() => {
    return Object.values((accept as Accept) || {}).flat();
  }, [accept]);

  const handleClipboardUpload = useCallback(async () => {
    const files = await getFileListByClipboard();

    if (!files.length) {
      msgWarn('当前剪切板无信息，请先截图或者复制图片后再操作');

      return;
    }

    void handleUpload(files);
  }, [handleUpload]);

  const showCropModal = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      imageCropperRef?.current?.showModal({ url, uid, defaultActiveKey });
      e.stopPropagation();
    },
    [imageCropperRef, url, uid, defaultActiveKey],
  );

  /**图片类型、大小、尺寸不符提示信息 */
  const renderCheckedInfo = useCallback(() => {
    if (!checkedResult) {
      const errorMsg = checkedErrorList?.join('/');
      return (
        <Flex>
          <Typography.Text
            className={styles.checked_info}
            ellipsis={{
              tooltip: errorMsg,
            }}
          >
            {errorMsg}
          </Typography.Text>
        </Flex>
      );
    }

    if (isCorrected) {
      return (
        <Typography.Text
          className={styles.corrected}
          ellipsis={{
            tooltip: '已修正',
          }}
        >
          已修正
        </Typography.Text>
      );
    }

    return null;
  }, [checkedErrorList, checkedResult, isCorrected, styles]);

  const handleDeleteFile = useCallback((file: UploadFile) => {
    if (onCustomDelete) {
      onCustomDelete(file);
    } else {
      handleRemoveFile(file);
    }
  }, []);

  const renderUploadEntry = useMemo(() => {
    return !disabled && !readonly ? (
      <DropUpload
        ref={dropUploadRef}
        disabled={disabled}
        noClick={noClick}
        accept={accept}
        multiple={false}
        onDrop={handleUpload}
      >
        <Popover
          rootClassName={styles.popover_wrapper}
          content={
            <Flex className="h-[32px]">
              <Flex justify="center" align="center" flex={1}>
                <Button
                  className="h-full w-full border-none hover:!bg-primary-bg"
                  disabled={disabled}
                  onClick={() => dropUploadRef.current?.open()}
                >
                  本地上传
                </Button>
              </Flex>
              {extraElementRender ? (
                <>
                  <div className="border-l border-solid border-border" />
                  <Flex
                    justify="center"
                    align="center"
                    flex={1}
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    {extraElementRender({
                      disabled,
                      accept: acceptArray,
                      onAddFilesByUrl: handleAddFilesByUrl,
                    })}
                  </Flex>
                </>
              ) : null}
              <div className="border-l border-solid border-border" />
              <Flex
                justify="center"
                align="center"
                flex={1}
                onClick={(e) => {
                  e.stopPropagation();
                }}
              >
                <Button
                  className="h-full w-full border-none hover:!bg-primary-bg"
                  disabled={disabled}
                  onClick={handleClipboardUpload}
                >
                  剪切板上传
                </Button>
              </Flex>
            </Flex>
          }
        >
          <Flex
            align="center"
            justify="center"
            className="cursor-pointer"
            style={{ width: boxWidth, height: boxHeight }}
          >
            {imagePlaceholder}
          </Flex>
        </Popover>
      </DropUpload>
    ) : null;
  }, [
    disabled,
    readonly,
    noClick,
    accept,
    handleUpload,
    styles.popover_wrapper,
    extraElementRender,
    acceptArray,
    handleAddFilesByUrl,
    handleClipboardUpload,
    boxWidth,
    boxHeight,
    imagePlaceholder,
  ]);

  return (
    <>
      <div
        className="flex items-center justify-center"
        style={{ width: boxWidth, height: boxHeight }}
      >
        {file ? (
          // group类名需保留，用于身份证上传鼠标移入时才显示删除按钮
          <div className="group relative h-full w-full rounded-xs border border-solid border-border-secondary">
            <Popover
              rootClassName={styles.crop_popover_wrapper}
              open={canCrop ? undefined : false}
              content={
                <Button
                  className="h-full w-full border-none hover:!bg-primary-bg"
                  onClick={showCropModal}
                >
                  裁剪
                </Button>
              }
            >
              <div
                className={twMerge(
                  'h-full w-full overflow-hidden',
                  isCorrected && styles.corrected_border,
                  !checkedResult && styles.checked_info_border,
                )}
              >
                <Image
                  width="100%"
                  height="100%"
                  className="object-contain"
                  src={file.url}
                  preview={{
                    mask: <EyeOutlined title="预览" />,
                  }}
                />
              </div>
            </Popover>
            {!readonly
              ? cloneElement(deleteIcon as React.ReactElement, {
                  onClick: () => handleDeleteFile(file),
                })
              : null}
            {renderCheckedInfo()}
          </div>
        ) : (
          renderUploadEntry
        )}
      </div>
      <YTUpload
        ref={uploadRef}
        maxCount={canUploadCount}
        accept={supportUploadType?.join()}
        fileSizeLimit={maxSingleSize}
        onProgress={handleFileChange}
        onSuccess={handleFileChange}
        onFail={handleFileChange}
        onFileExceedSizeLimit={handleFileExceedSizeLimit}
      />
      <ImageCropper
        ref={imageCropperRef}
        pictureFormat={checkRules?.acceptSuffix || defaultAcceptImageSuffix}
        maxSize={checkRules?.maxSize}
        minWidthHeight={checkRules?.minImageSize}
        whRatio={checkRules?.whRatio?.[0]}
        cropCallback={handleCropCallback}
      />
    </>
  );
};

const useStyle = createStyles(({ css, token }) => ({
  checked_info: css`
    font-size: ${token.fontSizeSM}px;
    color: ${token.colorError};
  `,
  popover_wrapper: css`
    min-width: 200px;

    .ant-popover-inner {
      padding: 4px;
    }
  `,
  crop_popover_wrapper: css`
    .ant-popover-inner {
      padding: 4px;
    }
  `,
  corrected: css`
    font-size: ${token.fontSizeSM}px;
    color: ${token.colorSuccess};
  `,
  checked_info_border: css`
    border: 1px solid ${token.colorError};
    border-radius: 2px;
  `,
  corrected_border: css`
    border: 1px solid ${token.colorSuccess};
    border-radius: 2px;
  `,
}));
