import type { ReactNode } from 'react';
import React, {
  forwardRef,
  Fragment,
  useImperativeHandle,
  useState,
} from 'react';
import type { ModalProps } from 'antd';
import { Modal } from 'antd';
import { VideoPlayer } from '../videoPlayer/VideoPlayer';
import { createStyles } from 'antd-style';

interface VideoPlayerModalProps {
  children?: ReactNode;
  modalProps?: ModalProps;
  videoJsOptions: any;
}

export type VideoPlayerModalRef = {
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
};

export const VideoPlayerModal = forwardRef<
  VideoPlayerModalRef,
  VideoPlayerModalProps
>((props, ref) => {
  const { styles } = useStyles();
  const [visible, setVisible] = useState<boolean>(false);

  useImperativeHandle(ref, () => {
    return {
      setVisible,
    };
  });

  const handleShowModal = () => {
    setVisible(true);
  };

  const handleCancel = () => {
    setVisible(false);
  };
  return (
    <Fragment>
      {props.children ? (
        <span onClick={handleShowModal}>{props.children}</span>
      ) : null}

      {visible ? (
        <Modal
          title="视频预览"
          open={visible}
          onCancel={handleCancel}
          footer={null}
          width={650}
          wrapClassName={styles.video_player_modal}
          {...props.modalProps}
        >
          <div style={{ width: 600 }}>
            <VideoPlayer {...props.videoJsOptions} />
          </div>
        </Modal>
      ) : null}
    </Fragment>
  );
});

export const useStyles = createStyles(({ css }) => {
  return {
    video_player_modal: css`
      .ant-modal-close {
        top: 0;
        right: 0;
      }
    `,
  };
});
