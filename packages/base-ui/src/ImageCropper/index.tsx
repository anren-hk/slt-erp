import { useMemo, forwardRef, useImperativeHandle } from 'react';
import Cropper from 'react-cropper';
import clsx from 'clsx';
import { Spin } from 'antd';
import { Modal } from '../modal/antdModal/Modal';
import { useImageCropper } from './hooks/useImageCropper';
import { ImageCropperProvider } from './imageCropperProvider';
import type { CropOriginParams, ImageCropperProps } from './type';
import { CollapseConfig } from './components/collapseConfig';
import { CropperFooter } from './components/cropperFooter';
import './cropper.css';
import styles from './style.module.less';

export type ImageCropperRef = {
  showModal: (params: CropOriginParams) => void;
  onCancel: () => void;
};

export const ImageCropper = forwardRef<ImageCropperRef, ImageCropperProps>(
  (props, ref) => {
    const { showRecommendSize = false } = props;
    const {
      cropperRef,
      originImgInfo,
      visible,
      imgLoading,
      cropStyle,
      activeKey,
      aspectRatio,
      containerRatio,
      lockRatio,
      cropSizeInfo,
      rotate,
      form,
      showInitialQuality,
      confirmLoading,
      spinTip,
      onActiveKeyChange,
      onSizeChange,
      onLockRatioChange,
      onRotateValueChange,
      handleChange,
      onResetCropper,
      handleScaleCanvas,
      showModal,
      onCancel,
      onOk,
      onCrop,
      handleReady,
    } = useImageCropper(props);

    const { url } = originImgInfo ?? {};

    useImperativeHandle(ref, () => ({
      showModal,
      onCancel,
    }));

    const values = useMemo(() => {
      return {
        showRecommendSize,
        form,
        activeKey,
        aspectRatio,
        rotate,
        lockRatio,
        cropSizeInfo,
        showInitialQuality,
        containerRatio,
        onActiveKeyChange,
        onSizeChange,
        onLockRatioChange,
        onRotateValueChange,
        handleChange,
        onResetCropper,
        handleScaleCanvas,
        onCancel,
        onOk,
        onCrop,
        handleReady,
      };
    }, [
      showRecommendSize,
      form,
      activeKey,
      aspectRatio,
      rotate,
      lockRatio,
      cropSizeInfo,
      showInitialQuality,
      containerRatio,
      handleChange,
      handleScaleCanvas,
      onActiveKeyChange,
      onLockRatioChange,
      onResetCropper,
      onRotateValueChange,
      onSizeChange,
      onCancel,
      onOk,
      onCrop,
      handleReady,
    ]);

    return (
      <Modal
        title="图片编辑工具"
        type="edit"
        size="xl"
        destroyOnClose
        wrapClassName={styles.image_cropper}
        open={visible}
        confirmLoading={imgLoading || confirmLoading}
        onCancel={onCancel}
        onOk={onOk}
      >
        <Spin
          spinning={confirmLoading}
          tip={spinTip}
          wrapperClassName={styles.spin_style}
        >
          <ImageCropperProvider.Provider value={values}>
            <div className="flex h-full">
              <CollapseConfig />
              <div
                className={clsx(styles.cropper_content, 'flex flex-1 flex-col')}
              >
                <Spin
                  spinning={imgLoading}
                  wrapperClassName={clsx(
                    styles.spin_style,
                    'h-full max-h-[640px] w-full max-w-[756px] flex-1 overflow-auto',
                  )}
                >
                  <div
                    className={clsx('h-full w-full', {
                      'flex items-center justify-center': containerRatio < 1,
                    })}
                  >
                    <Cropper
                      // background={false}
                      // zoomOnWheel={false}
                      center
                      responsive
                      restore
                      guides
                      src={url}
                      style={cropStyle}
                      initialAspectRatio={aspectRatio?.value as number}
                      ref={cropperRef}
                      crop={onCrop}
                      ready={handleReady}
                    />
                  </div>
                </Spin>
                <CropperFooter />
              </div>
            </div>
          </ImageCropperProvider.Provider>
        </Spin>
      </Modal>
    );
  },
);
