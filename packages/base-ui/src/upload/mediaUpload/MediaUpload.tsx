import { ImageCropper } from '../../ImageCropper';
import { SortableImageList } from '../components/sortableImageList/SortableImageList';
import { defaultAcceptImageSuffix } from '../constants';
import { YTUpload } from '../ytUpload/YTUpload';
import { useMediaUpload } from './MediaUpload.biz';
import { useStyles } from './MediaUpload.style';
import type { MediaUploadProps } from './MediaUpload.types';

export const MediaUpload = (props: MediaUploadProps) => {
  const { styles } = useStyles();
  const {
    disabled,
    multiple,
    uploadFileList,
    uploadRef,
    maxSingleSize,
    canUploadCount,
    showPasteArea,
    supportUploadType,
    accept,
    draggable,
    readonly,
    canCrop,
    imageCropperRef,
    checkRules,
    extraTagInfo,
    uploadPlaceholder = '上传图片',
    extraElementRender,
    handleCropCallback,
    handleUpload,
    handleRemoveFile,
    handleFileChange,
    handleFileExceedSizeLimit,
    onSortEnd,
    handleAddFilesByUrl,
  } = useMediaUpload(props);
  return (
    <>
      <div className={styles.media_upload}>
        {props.topAreaRender}
        <SortableImageList
          draggable={draggable}
          list={uploadFileList}
          imageCropperRef={imageCropperRef}
          canCrop={canCrop}
          disabled={disabled}
          multiple={multiple}
          accept={accept}
          showPasteArea={showPasteArea}
          readonly={readonly}
          extraTagInfo={extraTagInfo}
          uploadPlaceholder={uploadPlaceholder}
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
