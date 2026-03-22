import dayjs from 'dayjs';
import { useCallback } from 'react';
import type { VolumeInfo } from '../types';
import type { UploadFile } from '@slt/base-ui';
import { UploadStatus } from '@slt/upload-core';
import { DataImageType } from '@slt/utils';

type Props = {
  dataSource: VolumeInfo[];
};

export const useFormData = (props: Props) => {
  const { dataSource } = props;

  const handleTimeValue = useCallback((time?: string, end?: string) => {
    if (time) {
      return dayjs(time).format(`YYYY-MM` + (end ? `${end}` : ''));
    } else {
      return undefined;
    }
  }, []);

  const getBooksVolumeList = useCallback(
    (isVolume?: boolean) => {
      if (isVolume) {
        return dataSource?.map((item) => {
          return {
            ...item,
            id: item.id.includes('new') ? undefined : item.id,
          };
        });
      } else {
        return undefined;
      }
    },
    [dataSource],
  );

  const getBooksMaterialList = useCallback(
    (images?: {
      mainImage?: UploadFile[];
      mainVideo?: UploadFile[];
      subImage?: UploadFile[];
      materialImage?: UploadFile[];
      copyrightImage?: UploadFile[];
      detailImage?: UploadFile[];
    }) => {
      const mainImage = images?.mainImage ?? [];
      const mainVideo = images?.mainVideo ?? [];
      const subImage = images?.subImage ?? [];
      const materialImage = images?.materialImage ?? [];
      const copyrightImage = images?.copyrightImage ?? [];
      const detailImage = images?.detailImage ?? [];

      const booksMaterialList = [];

      if (mainImage.length) {
        booksMaterialList.push(
          ...mainImage
            .filter((file: UploadFile) => file.status === UploadStatus.Done)
            .map((file: UploadFile) => ({
              url: file.url,
              urlType: DataImageType.MainImage,
            })),
        );
      }

      if (subImage.length) {
        booksMaterialList.push(
          ...subImage
            .filter((file: UploadFile) => file.status === UploadStatus.Done)
            .map((file: UploadFile) => ({
              url: file.url,
              urlType: DataImageType.SubImage,
            })),
        );
      }

      if (detailImage) {
        booksMaterialList.push(
          ...detailImage
            .filter((file: UploadFile) => file.status === UploadStatus.Done)
            .map((file: UploadFile) => ({
              url: file.url,
              urlType: DataImageType.DetailImage,
            })),
        );
      }

      if (materialImage) {
        booksMaterialList.push(
          ...materialImage
            .filter((file: UploadFile) => file.status === UploadStatus.Done)
            .map((file: UploadFile) => ({
              url: file.url,
              urlType: DataImageType.MaterialImage,
            })),
        );
      }

      if (mainVideo) {
        booksMaterialList.push(
          ...mainVideo
            .filter((file: UploadFile) => file.status === UploadStatus.Done)
            .map((file: UploadFile) => ({
              url: file.url,
              urlType: DataImageType.MainVideo,
            })),
        );
      }

      if (copyrightImage) {
        booksMaterialList.push(
          ...copyrightImage
            .filter((file: UploadFile) => file.status === UploadStatus.Done)
            .map((file: UploadFile) => ({
              url: file.url,
              urlType: DataImageType.CopyrightImage,
            })),
        );
      }

      return booksMaterialList;
    },
    [],
  );

  return {
    handleTimeValue,
    getBooksVolumeList,
    getBooksMaterialList,
  };
};
