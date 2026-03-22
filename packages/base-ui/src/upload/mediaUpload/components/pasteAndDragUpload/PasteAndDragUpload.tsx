import {
  type ClipboardEvent,
  useMemo,
  useRef,
  useState,
  useCallback,
} from 'react';
import type { DropzoneOptions } from 'react-dropzone';
import { DropUpload } from '../../../components/dropUpload/DropUpload';
import useStyles from './PasteAndDragUpload.style';

interface IProps {
  /** 当复制的时候之后，上传复制的所有文件 */
  onUpload: (fileList: File[]) => void;
  className?: string;
  /** 是否允许上传 */
  disabled?: boolean;
}

/**
 * 支持粘贴图片和视频，进行文件上传
 * @param onUpload 拿到上传的文件，类型 File[]
 */
export const PasteAndDragUpload = (props: DropzoneOptions & IProps) => {
  const { styles, cx } = useStyles();
  const { onUpload, className, disabled, ...restOptions } = props;

  const inputRef = useRef<HTMLInputElement>(null);
  const [isFocus, setIsFocus] = useState(false);
  /** 判断是否有拖拽文件悬浮在上方 */
  const [isDragEnter, setIsDragEnter] = useState(false);

  const handleOnloadendClearValue = useCallback((blob: File) => {
    const reader = new FileReader();
    reader.readAsDataURL(blob);

    reader.onloadend = () => {
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    };
  }, []);

  const handlePaste = useCallback(
    (event: ClipboardEvent<HTMLInputElement>) => {
      if (disabled) {
        return;
      }

      setIsDragEnter(false);
      const clipboardData = event.clipboardData;
      const items = clipboardData.items;
      const blobList: File[] = [];
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item?.kind === 'file') {
          const blob = item?.getAsFile();
          if (blob) {
            blobList.push(blob);
            handleOnloadendClearValue(blob);
          }
        } else {
          // 等值已经粘贴上了之后再清空
          setTimeout(() => {
            if (inputRef.current) {
              inputRef.current.value = '';
            }
          });
        }
      }

      onUpload(blobList);
    },
    [disabled, handleOnloadendClearValue, onUpload],
  );

  const handleDrop = useCallback(
    (files: File[]) => {
      setIsDragEnter(false);
      onUpload(files);
    },
    [onUpload],
  );

  const placeholder = useMemo(() => {
    let newPlaceholder = '';
    if (isDragEnter) {
      newPlaceholder = '松开鼠标以添加附件';
    } else if (isFocus) {
      newPlaceholder = '请在此区域粘贴剪切板文件';
    } else {
      newPlaceholder = '将文件拖拽至此 或 点击此区域粘贴文件';
    }
    return newPlaceholder;
  }, [isDragEnter, isFocus]);

  return (
    <DropUpload disabled={disabled} onDrop={handleDrop} {...restOptions}>
      <input
        className={cx(
          styles.paste_upload,
          { [styles.file_suspension as string]: isDragEnter },
          className,
        )}
        type="text"
        value=""
        ref={inputRef}
        disabled={disabled}
        onPaste={handlePaste}
        placeholder={placeholder}
        onBlur={() => {
          !disabled && setIsFocus(false);
        }}
        onFocus={() => {
          !disabled && setIsFocus(true);
        }}
        onDragEnter={() => {
          !disabled && setIsDragEnter(true);
        }}
        onDragLeave={() => {
          !disabled && setIsDragEnter(false);
        }}
      />
    </DropUpload>
  );
};
