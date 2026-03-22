import { useCallback, type RefObject } from 'react';
import { clsx } from 'clsx';
import type { UploadFile } from '@slt/upload-core';
import { UploadStatus } from '@slt/upload-core';
import type { ImageCropperRef } from '../../../ImageCropper';
import {
  SelectUpload,
  type SelectUploadProps,
} from '../../mediaUpload/components/selectUpload/SelectUpload';
import type { ExtraTagInfo } from '../../mediaUpload/MediaUpload.types';
import { UploadThumbnailItem } from '../uploadThumbnailItem/UploadThumbnailItem';
import { PasteAndDragUpload } from '../../mediaUpload/components/pasteAndDragUpload/PasteAndDragUpload';
import { useStyles } from './SortableImageList.style';
import { Button, Image } from 'antd';
import { getFileListByClipboard } from '../../utils';
import { msgWarn } from '../../../message/Message';
import { rectSortingStrategy, SortableContext } from '@dnd-kit/sortable';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { restrictToParentElement } from '@dnd-kit/modifiers';
import { SortableItem } from '../SortableItem';

type Props = {
  list: UploadFile[];
  /** 是否可拖拽 */
  draggable?: boolean;
  /** 是否允许使用图片裁剪工具 */
  canCrop?: boolean;
  /**仅预览 */
  readonly?: boolean;
  /**额外标签信息 */
  extraTagInfo?: ExtraTagInfo;
  imageCropperRef?: RefObject<ImageCropperRef>;
  uploadPlaceholder: string;
  onDragEnd: (ev: DragEndEvent) => void;
  onRemove: (file: UploadFile) => void;
  onAddFilesByUrl: (urlList: string[]) => void;
  showPasteArea?: boolean;
} & SelectUploadProps;

export const SortableImageList = (props: Props) => {
  const { styles, cx } = useStyles();
  const {
    list = [],
    readonly = false,
    draggable = true,
    canCrop = false,
    imageCropperRef,
    disabled,
    accept,
    multiple,
    extraTagInfo,
    uploadPlaceholder,
    onUpload,
    onDragEnd,
    onRemove,
    onAddFilesByUrl,
    showPasteArea = false,
    extraElementRender,
  } = props;

  const handleClipboardUpload = useCallback(async () => {
    const files = await getFileListByClipboard();

    if (!files.length) {
      msgWarn('当前剪切板无信息，请先截图或者复制图片后再操作');

      return;
    }

    onUpload(files);
  }, [onUpload]);

  const renderUploadEntry = useCallback(() => {
    return !disabled && !readonly ? (
      <div className={clsx('upload_draggable', styles.upload_draggable)}>
        <SelectUpload
          disabled={disabled}
          multiple={multiple}
          onUpload={onUpload}
          accept={accept}
          uploadPlaceholder={uploadPlaceholder}
          noClick={false}
          clipboardUpload={
            <Button
              className="h-full w-full border-none hover:!bg-primary-bg"
              disabled={disabled}
              onClick={handleClipboardUpload}
            >
              剪切板上传
            </Button>
          }
          extraElementRender={extraElementRender}
          onAddFilesByUrl={onAddFilesByUrl}
        />
      </div>
    ) : null;
  }, [
    disabled,
    readonly,
    styles.upload_draggable,
    multiple,
    onUpload,
    accept,
    uploadPlaceholder,
    handleClipboardUpload,
    extraElementRender,
    onAddFilesByUrl,
  ]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 鼠标按下后移动超过8px才算作拖拽
      },
    }),
  );

  return (
    <div className={styles.custom_upload_wrapper}>
      <DndContext
        sensors={sensors}
        modifiers={[restrictToParentElement]}
        onDragEnd={onDragEnd}
      >
        <SortableContext
          items={list.map((i) => i.uid)}
          strategy={rectSortingStrategy}
        >
          <Image.PreviewGroup>
            {list.map((item, index) => {
              const isUploadDone = item.status === UploadStatus.Done;
              const isDragDisabled = !isUploadDone || !draggable || readonly;
              const allowOperate = !readonly;

              return (
                <SortableItem
                  key={item.uid}
                  disabled={isDragDisabled}
                  file={item}
                >
                  <div
                    className={cx({
                      [styles.upload_draggable_extra]: allowOperate,
                    })}
                  >
                    <UploadThumbnailItem
                      file={{ ...item, index }}
                      canCrop={canCrop}
                      canDelete={allowOperate}
                      imageCropperRef={imageCropperRef}
                      extraTagInfo={extraTagInfo}
                      onRemove={onRemove}
                    />
                  </div>
                </SortableItem>
              );
            })}
          </Image.PreviewGroup>
        </SortableContext>
      </DndContext>
      {renderUploadEntry()}
      {showPasteArea && !disabled && !readonly ? (
        <PasteAndDragUpload
          disabled={disabled}
          multiple={multiple}
          onUpload={onUpload}
        />
      ) : null}
    </div>
  );
};
