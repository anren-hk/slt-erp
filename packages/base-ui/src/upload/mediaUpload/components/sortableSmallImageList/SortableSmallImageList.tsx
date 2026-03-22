import {
  useCallback,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from 'react';
import { UploadStatus, type UploadFile } from '@slt/upload-core';
import type { SelectUploadProps } from '../selectUpload/SelectUpload';
import {
  DropUpload,
  type DropUploadRef,
} from '../../../components/dropUpload/DropUpload';
import { Button, Divider, Flex, Popover, Typography } from 'antd';
import { Image } from '../../../../image/Image';
import { createStyles } from 'antd-style';
import type { Accept } from 'react-dropzone';
import { CloseCircleFilled, EyeOutlined } from '@ant-design/icons';
import type { ImageCheckedInfo } from '../../../checkImage/type';
import { getFileListByClipboard } from '../../../utils';
import { msgWarn } from '../../../../message/Message';
import { type ImageCropperRef } from '../../../../ImageCropper';
import { CropperPanelType } from '../../../../ImageCropper/data';
import { IconFont } from '../../../../iconFont/IconFont';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { restrictToParentElement } from '@dnd-kit/modifiers';
import { rectSortingStrategy, SortableContext } from '@dnd-kit/sortable';
import { SortableItem } from '../../../components/SortableItem';

type Props = {
  imageSize?: number;
  imagePlaceholder?: ReactNode;
  list: UploadFile[];
  /** 是否可拖拽 */
  draggable?: boolean;
  /** 是否允许使用图片裁剪工具 */
  canCrop?: boolean;
  /**仅预览 */
  readonly?: boolean;
  imageCropperRef?: RefObject<ImageCropperRef>;
  onDragEnd: (ev: DragEndEvent) => void;
  onRemove: (file: UploadFile) => void;
} & SelectUploadProps;

export const SortableSmallImageList = (props: Props) => {
  const {
    list = [],
    readonly = false,
    draggable = true,
    canCrop = false,
    disabled,
    accept,
    multiple,
    imageSize,
    imagePlaceholder,
    imageCropperRef,
    onUpload,
    onDragEnd,
    onRemove,
    onAddFilesByUrl,
    extraElementRender,
  } = props;

  const dropUploadRef = useRef<DropUploadRef>(null);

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

    onUpload(files);
  }, [onUpload]);

  const renderUploadEntry = useCallback(() => {
    return !disabled && !readonly ? (
      <div>
        <DropUpload
          ref={dropUploadRef}
          disabled={disabled}
          noClick
          accept={accept}
          multiple={multiple}
          onDrop={onUpload}
        >
          <Popover
            rootClassName={styles.popover_wrapper}
            content={
              <Flex>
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
                        onAddFilesByUrl: onAddFilesByUrl,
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
              style={{ width: imageSize, height: imageSize }}
            >
              {imagePlaceholder}
            </Flex>
          </Popover>
        </DropUpload>
      </div>
    ) : null;
  }, [
    disabled,
    readonly,
    accept,
    multiple,
    onUpload,
    styles.popover_wrapper,
    extraElementRender,
    acceptArray,
    onAddFilesByUrl,
    handleClipboardUpload,
    imageSize,
    imagePlaceholder,
  ]);

  const renderImgMask = useCallback(
    (file: UploadFile & ImageCheckedInfo) => {
      const { uid, url, checkedInfo } = file;
      const { defaultActiveKey = CropperPanelType.Size } = checkedInfo || {};

      const showCropModal = (e: React.MouseEvent<HTMLDivElement>) => {
        imageCropperRef?.current?.showModal({ url, uid, defaultActiveKey });
        e.stopPropagation();
      };

      return (
        <div className="flex items-center">
          {canCrop ? (
            <>
              <div className="inline-flex" title="裁剪" onClick={showCropModal}>
                <IconFont type="icon-Screenshot" className="text-[14px]" />
              </div>
              <Divider type="vertical" className="mx-[4px] border-white" />
            </>
          ) : null}
          <div className="inline-flex" title="预览">
            <EyeOutlined className="text-[14px]" />
          </div>
        </div>
      );
    },
    [canCrop, imageCropperRef],
  );

  /**图片类型、大小、尺寸不符提示信息 */
  const renderCheckedInfo = useCallback(
    (
      isCorrected: boolean,
      checkedResult: boolean | undefined,
      checkedErrorList: string[],
    ) => {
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
    },
    [styles],
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 鼠标按下后移动超过8px才算作拖拽
      },
    }),
  );

  return (
    <div className="flex flex-wrap gap-x-xxs gap-y-md">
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
            {list.map((item: UploadFile & ImageCheckedInfo, index) => {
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
                    key={index}
                    style={{ width: imageSize, height: imageSize }}
                  >
                    <div className="relative h-full w-full rounded-xs border border-solid border-border-secondary">
                      <div className="h-full w-full overflow-hidden">
                        <Image
                          width="100%"
                          height="100%"
                          className="object-contain"
                          src={item.url}
                          preview={{ mask: renderImgMask(item) }}
                        />
                      </div>
                      {allowOperate ? (
                        <CloseCircleFilled
                          size={10}
                          className="absolute right-[-3px] top-[-3px] cursor-pointer text-black/60"
                          onClick={() => onRemove(item)}
                        />
                      ) : null}
                      {renderCheckedInfo(
                        item.isCorrected ?? false,
                        item.checkedInfo?.result,
                        item.checkedInfo?.errorList || [],
                      )}
                    </div>
                  </div>
                </SortableItem>
              );
            })}
          </Image.PreviewGroup>
        </SortableContext>
      </DndContext>
      {renderUploadEntry()}
    </div>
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
  corrected: css`
    font-size: ${token.fontSizeSM}px;
    color: ${token.colorSuccess};
  `,
}));
