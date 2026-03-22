import type { FormInstance, UploadFile } from '@slt/base-ui';
import { net } from '@slt/net';
import {
  bossBooksQueryById,
  bossBooksReviewQueryByReviewId,
} from '@slt/services';
import dayjs from 'dayjs';
import { useCallback, useEffect, useState } from 'react';
import type { VolumeInfo } from '../types';
import { DataImageType, echoUploadImg, echoUploadVideo } from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';

export const useEditData = (props: {
  id?: string | null;
  reviewId?: string | null;
  form: FormInstance;
  onVolumeTableChange: (newDataSource: VolumeInfo[]) => void;
}) => {
  const { id, reviewId, form, onVolumeTableChange } = props;

  const [bookInfo, setBookInfo] = useState<CommonRecord | undefined>(undefined);

  const [loading, setLoading] = useState<boolean>(false);

  const genMaterialListFormData = useCallback(
    (
      booksMaterialList:
        | {
            url: string;
            urlType: DataImageType;
          }[]
        | undefined,
    ): Record<string, UploadFile[]> => {
      const mainImage: UploadFile[] = [];
      const mainVideo: UploadFile[] = [];
      const subImage: UploadFile[] = [];
      const materialImage: UploadFile[] = [];
      const copyrightImage: UploadFile[] = [];
      const detailImage: UploadFile[] = [];

      if (booksMaterialList?.length) {
        booksMaterialList
          .filter((item) => !!item.url)
          .forEach((item) => {
            if (item.urlType === DataImageType.MainImage) {
              mainImage.push(echoUploadImg(item.url));
            }
            if (item.urlType === DataImageType.MainVideo) {
              mainVideo.push(echoUploadVideo(item.url));
            }
            if (item.urlType === DataImageType.SubImage) {
              subImage.push(echoUploadImg(item.url));
            }
            if (item.urlType === DataImageType.MaterialImage) {
              materialImage.push(echoUploadImg(item.url));
            }
            if (item.urlType === DataImageType.CopyrightImage) {
              copyrightImage.push(echoUploadImg(item.url));
            }
            if (item.urlType === DataImageType.DetailImage) {
              detailImage.push(echoUploadImg(item.url));
            }
          });

        return {
          mainImage,
          mainVideo,
          subImage,
          materialImage,
          copyrightImage,
          detailImage,
        };
      }
      return {};
    },
    [],
  );

  const fetchData = useCallback(async () => {
    const queryId = id || reviewId;
    if (queryId) {
      const netRequest = reviewId
        ? bossBooksReviewQueryByReviewId
        : bossBooksQueryById;
      setLoading(true);
      const response = await net
        .fetch(netRequest({ id: queryId }))
        .finally(() => {
          setLoading(false);
        });
      if (response.success && response.data) {
        const {
          publishDate,
          printTime,
          booksVolumeList,
          booksMaterialList,
          bookCategoryId,
          bookCategoryName,
          publisherId,
          publisherName,
          bindingId,
          bindingName,
          format,
          formatIdName,
          language,
          languageName,
          paperTypeId,
          paperTypeName,
          ...rest
        } = response.data;

        const echoMaterials = genMaterialListFormData(booksMaterialList);
        const newValues = {
          ...rest,
          ...echoMaterials,
          publishDate: publishDate?.length ? dayjs(publishDate) : undefined,
          printTime: printTime?.length ? dayjs(printTime) : undefined,
          bookCategory: bookCategoryId
            ? { title: bookCategoryName, key: bookCategoryId }
            : undefined,
          publisher: publisherId
            ? { label: publisherName, value: publisherId }
            : undefined,
          binding: bindingId
            ? { label: bindingName, value: bindingId }
            : undefined,
          format: format ? format : undefined,
          language: language ? language : undefined,
          paperType: paperTypeId
            ? { label: paperTypeName, value: paperTypeId }
            : undefined,
        };

        setBookInfo(newValues);
        if (booksVolumeList?.length) {
          onVolumeTableChange(
            booksVolumeList?.map(
              (item: {
                booksIsbn?: string;
                id?: string;
                volumeName?: string;
                volumeNo?: string;
              }) => ({
                booksIsbn: item.booksIsbn,
                id: item.id,
                volumeName: item.volumeName,
                volumeNo: item.volumeNo,
              }),
            ),
          );
        }
      }
    }
    return undefined;
  }, [id, reviewId, genMaterialListFormData, onVolumeTableChange]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    bookInfo && form.resetFields();
  }, [bookInfo, form]);

  return { loading, bookInfo };
};
