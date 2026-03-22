import { forwardRef, useImperativeHandle } from 'react';
import { useDropzone } from 'react-dropzone';
import type { IPasteUpload } from './DropUpload.types';

export interface DropUploadRef {
  open: () => void;
}

export const DropUpload = forwardRef<DropUploadRef, IPasteUpload>(
  (props, ref) => {
    const { className, children, id, ...dropOptions } = props;

    const { getRootProps, getInputProps, open } = useDropzone({
      noClick: true,
      ...dropOptions,
    });

    useImperativeHandle(ref, () => ({
      open,
    }));

    return (
      <div className={className} id={id} {...getRootProps()}>
        <input {...getInputProps()} />
        {children}
      </div>
    );
  },
);
