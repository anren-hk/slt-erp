import { useTabSearchParams } from '@/store/system';
import { Form, type FormInstance } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { net } from '@slt/net';
import {
  bossBooksQueryById,
  OfficialGoodsType,
  type BooksVO,
} from '@slt/services';
import { useMount } from 'ahooks';
import dayjs from 'dayjs';
import { useCallback, useState } from 'react';
import type { SelectedBookDTO, VolumeInfo } from '../types';
import { cloneDeep, isNil } from 'lodash-es';
import {
  DataImageType,
  echoUploadImg,
  removeEmptyProperties,
} from '@slt/utils';
import { handleBatchModifyDistributionPrice } from '@/utils/price';
import { useDistributionLevelPriceConfig } from '@/hooks/data/useDistributionLevelPriceConfig';
import type { GoodsSpuVOFormValues } from '../goodsInfoDetail';

export const useBookInfoDetail = (props: {
  type: 'add' | 'edit' | 'view';
  form: FormInstance<GoodsSpuVOFormValues>;
  onSelectGoodsType: (goodsType: OfficialGoodsType) => void;
  onVolumeTableChange: (newDataSource: VolumeInfo[]) => void;
  setSelectedBook: (value: SelectedBookDTO | undefined) => void;
}) => {
  const {
    form,
    type,
    setSelectedBook,
    onSelectGoodsType,
    onVolumeTableChange,
  } = props;

  const [fetchBookInfoLoading, setFetchBookInfoLoading] =
    useState<boolean>(false);
  const { levelPriceConfig } = useDistributionLevelPriceConfig({ type: 1 });

  const searchParams = useTabSearchParams();

  const bookId = searchParams.get('bookId') ?? undefined;
  const goodsId = searchParams.get('goodsId') ?? undefined;
  const categoryId = searchParams.get('categoryId') ?? undefined;
  const categoryName = searchParams.get('categoryName') ?? undefined;

  const goodsName = Form.useWatch('goodsName', form);

  const goodsNo = Form.useWatch('goodsNo', form);

  const getMainPicUrlList = useCallback(
    (booksMaterialList?: CommonRecord[]) => {
      if (booksMaterialList?.length) {
        return booksMaterialList
          .filter(
            (item: CommonRecord) => item.urlType === DataImageType.MainImage,
          )
          .map((item: CommonRecord) => echoUploadImg(item.url));
      } else {
        return undefined;
      }
    },
    [],
  );

  const getDetailPicInfoList = useCallback(
    (booksMaterialList?: CommonRecord[]) => {
      if (booksMaterialList?.length) {
        return booksMaterialList
          .filter(
            (item: CommonRecord) => item.urlType === DataImageType.DetailImage,
          )
          .map((item: CommonRecord) => echoUploadImg(item.url));
      } else {
        return undefined;
      }
    },
    [],
  );

  const handleSetForm = useCallback(
    (values: BooksVO) => {
      const {
        isbn,
        bookName,
        price: bookPrice,
        publishDate,
        publisherId,
        publisherName,
        author,
        // 以上信息需要强制覆盖
        printTime,
        booksVolumeList,
        booksMaterialList,
        bookCategoryId,
        bookCategoryName,
        bindingId,
        bindingName,
        format,
        language,
        paperTypeId,
        paperTypeName,
        ...rest
      } = values;

      const beforeFormatValues: CommonRecord = {
        ...rest,
        printTime: printTime?.length ? dayjs(printTime) : undefined,
        goodsName: goodsName ?? rest.bookName,
        goodsNo: goodsNo ?? rest.isbn,
        bookCategory: bookCategoryId
          ? { title: bookCategoryName, key: bookCategoryId }
          : undefined,
        binding: bindingId
          ? { label: bindingName, value: bindingId }
          : undefined,
        format: format ? format : undefined,
        language: language ? language : undefined,
        paperType: paperTypeId
          ? { label: paperTypeName, value: paperTypeId }
          : undefined,
        mainPicUrlList: getMainPicUrlList(booksMaterialList),
        detailPicInfoList: getDetailPicInfoList(booksMaterialList),
      };

      // 过滤空值
      const formatValues = removeEmptyProperties(beforeFormatValues);
      const newValues = {
        ...formatValues,
        isbn: isbn ? isbn : undefined,
        bookName: bookName ? bookName : undefined,
        price: bookPrice ? bookPrice : undefined,
        publishDate: publishDate ? dayjs(publishDate) : undefined,
        publisher:
          publisherId && publisherName
            ? {
                label: publisherName,
                value: publisherId,
              }
            : undefined,
        author: author ? author : undefined,
      } as GoodsSpuVOFormValues;

      form.setFieldsValue(newValues);
      if (booksVolumeList?.length) {
        onVolumeTableChange(
          booksVolumeList.map((item) => ({
            booksIsbn: item.booksIsbn,
            id: item.id,
            volumeName: item.volumeName,
            volumeNo: item.volumeNo,
          })),
        );
      }

      const skuInfoList = cloneDeep(
        form.getFieldValue('skuInfoList'),
      ) as CommonRecord[];

      if (skuInfoList && skuInfoList.length > 0 && !goodsNo) {
        skuInfoList[0].goodsSkuNo = rest.isbn;
      }

      const { price } = newValues;
      const newSkuInfoLists = handleBatchModifyDistributionPrice(
        skuInfoList,
        'price',
        !isNil(price) ? Number(price) : undefined,
        levelPriceConfig,
      );

      form.setFieldValue('skuInfoList', newSkuInfoLists);

      onSelectGoodsType(OfficialGoodsType.图书);

      return newValues as BooksVO;
    },
    [
      form,
      goodsName,
      goodsNo,
      onSelectGoodsType,
      onVolumeTableChange,
      levelPriceConfig,
      getMainPicUrlList,
      getDetailPicInfoList,
    ],
  );

  const fetchData = useCallback(
    async (selectedBookId?: string) => {
      if (selectedBookId) {
        setFetchBookInfoLoading(true);
        const response = await net
          .fetch(bossBooksQueryById({ id: selectedBookId }))
          .finally(() => {
            setFetchBookInfoLoading(false);
          });
        if (response.success && response.data) {
          return handleSetForm(response.data);
        }
      }
      return undefined;
    },
    [handleSetForm],
  );

  useMount(async () => {
    if (bookId && !goodsId) {
      const response = await fetchData(bookId);
      if (response) {
        setSelectedBook({
          id: bookId,
          isbn: response?.isbn ?? '',
          name: response?.bookName ?? '',
          bookState: response?.status === 2 ? 1 : response?.status,
          auditReason: response?.auditReason,
        });
      }
    }
  });

  useMount(() => {
    if (categoryId && categoryName) {
      form.setFieldValue('category', {
        label: categoryName,
        value: categoryId,
      });
    }
  });

  return { bookId, fetchBookInfoLoading, handleSetForm, fetchData };
};
