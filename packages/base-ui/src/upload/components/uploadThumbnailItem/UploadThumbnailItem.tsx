import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { RefObject } from 'react';
import type { ImageProps } from 'antd';
import { Popconfirm, Divider, Tag, Typography } from 'antd';
import { Image } from '../../../image/Image';
import {
  CloseCircleFilled,
  EyeOutlined,
  LoadingOutlined,
} from '@ant-design/icons';
import type { UploadFile } from '@slt/upload-core';
import { UploadStatus } from '@slt/upload-core';
import type { ImageCropperRef } from '../../../ImageCropper';
import { GoodsImage } from '../../../goodsImage/GoodsImage';
import { getVideoBase64, handleJudgeIsVideo } from '../../utils';
import { useStyles } from './UploadThumbnailItem.style';
import type { VideoPlayerModalRef } from '../../../videoPlayerModal/VideoPlayerModal';
import { VideoPlayerModal } from '../../../videoPlayerModal/VideoPlayerModal';
import { IconFont } from '../../../iconFont/IconFont';
import { useDesignToken } from '../../../hooks/useDesignToken/useDesignToken';
import type { ExtraTagInfo } from '../../mediaUpload/MediaUpload.types';
import type { ImageCheckedInfo } from '../../checkImage/type';
import { CropperPanelType } from '../../../ImageCropper/data';

type Props = {
  file: UploadFile & ImageCheckedInfo & { index?: number };
  /**自定义预览节点 */
  customPreviewMaskNode?: React.ReactNode;
  /**是否展示删除按钮 */
  canDelete?: boolean;
  /** 是否需要二次删除确认，默认是需要 */
  deleteConfirm?: boolean;
  /** 是否允许使用图片裁剪工具 */
  canCrop?: boolean;
  className?: string;
  imageCropperRef?: RefObject<ImageCropperRef>;
  /**额外标签信息 */
  extraTagInfo?: ExtraTagInfo;
  /**删除 */
  onRemove: (file: UploadFile) => void;
};

export const UploadThumbnailItem = (props: Props) => {
  const { styles, cx } = useStyles();
  const {
    file,
    customPreviewMaskNode,
    canCrop = false,
    canDelete = true,
    deleteConfirm = false,
    className = '',
    imageCropperRef,
    extraTagInfo,
    onRemove,
  } = props;
  const { uid, url, index = 0, checkedInfo, isCorrected } = file;
  const {
    title: tagTitle,
    showNumber = true,
    maxCount = 0,
  } = extraTagInfo || {};
  const {
    result: checkedResult = true,
    errorList: checkedErrorList = [],
    defaultActiveKey = CropperPanelType.Size,
  } = checkedInfo || {};

  const [imgUrl, setImgUrl] = useState('');

  const imgContainerRef = useRef<HTMLDivElement>(null);
  const videoPlayerModalRef = useRef<VideoPlayerModalRef | null>(null);

  const token = useDesignToken();

  /**视频文件 */
  const isVideo = useMemo(() => {
    return file && handleJudgeIsVideo(file);
  }, [file]);

  const resetVideoCover = useCallback(async (url?: string) => {
    if (url) {
      const width = imgContainerRef.current?.offsetWidth;
      const height = imgContainerRef.current?.offsetHeight;
      let params;
      if (width && height) {
        params = { width, height };
      }

      setImgUrl(await getVideoBase64(url, params));
    }
  }, []);

  useEffect(() => {
    if (isVideo) {
      resetVideoCover(url);
    } else {
      setImgUrl(url || '');
    }
  }, [url, isVideo, resetVideoCover]);

  /**图片、视频预览 */
  const handlePreview = useCallback(
    (file: UploadFile) => {
      const { url } = file;
      if (url) {
        if (isVideo) {
          videoPlayerModalRef.current?.setVisible(true);
        }
      }
    },
    [isVideo],
  );

  const showCropModal = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      imageCropperRef?.current?.showModal({ url, uid, defaultActiveKey });
      e.stopPropagation();
    },
    [defaultActiveKey, imageCropperRef, uid, url],
  );

  const renderImgMask = useCallback(
    (file: UploadFile) => {
      return (
        <div
          className={styles.preview_mask}
          onClick={(e) => {
            if (isVideo) {
              // 阻止默认的图片渲染
              e.stopPropagation();
              handlePreview(file);
            }
          }}
        >
          {canCrop ? (
            <Fragment>
              <div
                className={styles.operate_item}
                title="裁剪"
                onClick={showCropModal}
              >
                <IconFont type="icon-Screenshot" className="text-[16px]" />
              </div>
              <Divider className={styles.operate_divider} type="vertical" />
            </Fragment>
          ) : null}
          <div className={styles.operate_item} title="预览">
            <EyeOutlined className="text-[16px]" />
          </div>
        </div>
      );
    },
    [
      canCrop,
      handlePreview,
      isVideo,
      showCropModal,
      styles.operate_divider,
      styles.operate_item,
      styles.preview_mask,
    ],
  );

  const previewOptions = useMemo(() => {
    let options: ImageProps['preview'] = {
      visible: false,
      mask: renderImgMask(file),
    };

    if (customPreviewMaskNode) {
      options = { ...options, mask: customPreviewMaskNode };
    }

    return options;
  }, [customPreviewMaskNode, file, renderImgMask]);

  const renderItem = useCallback(
    (file: UploadFile) => {
      if (
        [UploadStatus.Uploading, UploadStatus.Pending].includes(file.status)
      ) {
        return (
          <div className={styles.upload_loading}>
            <LoadingOutlined className={styles.upload_loading_icon} />
            <div>上传中</div>
          </div>
        );
      } else if (file.status === UploadStatus.Done) {
        return imgUrl ? (
          <GoodsImage
            src={imgUrl}
            size="fit"
            className={styles.image_style}
            preview={previewOptions}
          />
        ) : null;
      }
    },
    [
      imgUrl,
      previewOptions,
      styles.image_style,
      styles.upload_loading,
      styles.upload_loading_icon,
    ],
  );

  /**图片类型、大小、尺寸不符提示信息 */
  const renderCheckedInfo = useCallback(() => {
    if (!checkedResult) {
      const errorMsg = checkedErrorList?.join('/');
      return (
        <Typography.Text
          className={styles.checked_info}
          ellipsis={{
            tooltip: errorMsg,
          }}
        >
          {errorMsg}
        </Typography.Text>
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
  }, [checkedErrorList, isCorrected, checkedResult, styles]);

  /**主图标签 */
  const renderExtraTag = useCallback(() => {
    return tagTitle && (!maxCount || index < maxCount) ? (
      <Tag className={styles.extra_tag} color={token.colorPrimary}>
        {tagTitle}
        {showNumber ? index + 1 : null}
      </Tag>
    ) : null;
  }, [
    index,
    maxCount,
    showNumber,
    styles.extra_tag,
    tagTitle,
    token.colorPrimary,
  ]);

  return (
    <div className={styles.upload_item}>
      <div
        ref={imgContainerRef}
        className={cx(
          styles.upload_thumbnail_item,
          className,
          checkedResult && isCorrected ? '!border-success' : '',
          !checkedResult ? '!border-error' : '',
        )}
      >
        {renderItem(file)}
        {renderExtraTag()}
        {canDelete ? (
          <Popconfirm
            title={`确定是否删除${isVideo ? '视频' : '图片'}`}
            onConfirm={() => {
              onRemove(file);
            }}
            disabled={!deleteConfirm}
            className={styles.popconfirm_style}
            openClassName={styles.popconfirm_open_style}
          >
            <CloseCircleFilled
              className="rounded-full bg-white"
              onClick={() => {
                if (!deleteConfirm) {
                  onRemove(file);
                }
              }}
            />
          </Popconfirm>
        ) : null}
      </div>
      {renderCheckedInfo()}
      {isVideo ? (
        <VideoPlayerModal
          ref={videoPlayerModalRef}
          videoJsOptions={{
            autoplay: true,
            controls: true,
            sources: [
              {
                src: file.url,
                type: 'video/mp4',
              },
            ],
          }}
        />
      ) : null}
    </div>
  );
};
