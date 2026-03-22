import { useMediaUpload } from './MediaUpload.biz';
import type { MediaUploadProps } from './MediaUpload.types';
import { YTUpload } from '../ytUpload/YTUpload';
import { UploadOutlined } from '@ant-design/icons';
import { type ReactNode } from 'react';
import { SortableSmallImageList } from './components/sortableSmallImageList/SortableSmallImageList';
import { ImageCropper } from '../../ImageCropper';
import { defaultAcceptImageSuffix } from '../constants';

export const SmallImageUpload = (
  props: MediaUploadProps & {
    imageSize?: number;
    imagePlaceholder?: ReactNode;
  },
) => {
  const params = useMediaUpload(props);

  const {
    imageSize = 24,
    imagePlaceholder = <UploadOutlined className="text-primary" />,
  } = props;

  const {
    disabled,
    uploadFileList,
    uploadRef,
    maxSingleSize,
    canUploadCount,
    supportUploadType,
    multiple,
    draggable,
    canCrop,
    imageCropperRef,
    checkRules,
    handleUpload,
    handleFileChange,
    handleFileExceedSizeLimit,
    handleRemoveFile,
    extraElementRender,
    accept,
    handleAddFilesByUrl,
    handleCropCallback,
    onSortEnd,
  } = params;

  return (
    <>
      <div className="flex">
        <SortableSmallImageList
          imageSize={imageSize}
          imagePlaceholder={imagePlaceholder}
          draggable={draggable}
          list={uploadFileList}
          imageCropperRef={imageCropperRef}
          canCrop={canCrop}
          disabled={disabled}
          multiple={multiple}
          accept={accept}
          uploadPlaceholder="上传图片"
          extraElementRender={extraElementRender}
          onUpload={handleUpload}
          onDragEnd={onSortEnd}
          onRemove={handleRemoveFile}
          onAddFilesByUrl={handleAddFilesByUrl}
        />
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
