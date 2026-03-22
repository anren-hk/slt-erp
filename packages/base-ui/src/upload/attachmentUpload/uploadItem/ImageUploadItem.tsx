import { Flex } from 'antd';
import { Image } from '../../../image/Image';
import type { FileUploadItemProps } from '../types';
import { createStyles } from 'antd-style';
import { CloseCircleFilled } from '@ant-design/icons';

export const ImageUploadItem = (props: FileUploadItemProps) => {
  const { file, isView, onRemove } = props;
  const { styles } = useStyles();

  if (!file.url) {
    return null;
  }

  return (
    <Flex vertical className={styles.upload_image_item}>
      {!isView ? (
        <div className={styles.popconfirm_style}>
          <CloseCircleFilled onClick={() => onRemove?.(file)} />
        </div>
      ) : null}
      <Image src={file.url} width={72} height={72} />
    </Flex>
  );
};

const useStyles = createStyles(({ cx, token, css }) => {
  const popconfirm_style = cx(css`
    position: absolute;
    top: -8px;
    right: -8px;
    z-index: 10;
    display: none;
    cursor: pointer;
    color: ${token.colorError};
    font-size: ${token.sizeMD}px;
  `);

  return {
    upload_image_item: css`
      position: relative;
      width: 84px;
      height: 84px;
      border-radius: 6px;
      padding: 6px;
      border: 1px solid ${token.colorBorder};
      &:hover {
        .${popconfirm_style} {
          display: flex;
        }
      }
    `,
    popconfirm_style,
  };
});
