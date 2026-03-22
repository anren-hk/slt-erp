import { useContext } from 'react';
import { YTUploadContext } from './types';

export const useYTUploadContext = () => {
  return useContext(YTUploadContext);
};
