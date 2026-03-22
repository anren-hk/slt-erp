import type { ReactElement } from 'react';
import type { DropzoneOptions } from 'react-dropzone';

export interface IPasteUpload extends DropzoneOptions {
  className?: string;
  children: ReactElement;
  id?: string;
}
