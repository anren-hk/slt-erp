import { useTabSearchParams } from '@/store/system';
import type { FormInstance } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { net } from '@slt/net';
import {
  basicGoodsSpuDetailById,
  OfficialGoodsType,
  type GoodsSkuDetailVO,
  type GoodsSpuVO,
} from '@slt/services';
import { echoUploadImg, FieldCustomBusinessType } from '@slt/utils';
import { useMount } from 'ahooks';
import dayjs from 'dayjs';
import {
  useCallback,
  useEffect,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import type { SelectedBookDTO, VolumeInfo } from '../types';
import { useMutation } from '@slt/net-query';
import { useFieldCustom, type SkuMultiSupplierInfo } from '@/components/biz';

type Props = {
  form: FormInstance;
  type: 'add' | 'edit' | 'view';
  onSelectGoodsType: (goodsType: OfficialGoodsType) => void;
  onVolumeTableChange: (newDataSource: VolumeInfo[]) => void;
  setSelectedBook: (value: SelectedBookDTO | undefined) => void;
  onAddGoodsType: (key: string, value: string) => void;
  setSpecPicUrlListSourceData: Dispatch<SetStateAction<Array<CommonRecord>>>;
};

export const useGoodsInfoDetail = (props: Props) => {
  const {
    form,
    type,
    setSelectedBook,
    onSelectGoodsType,
    onVolumeTableChange,
    onAddGoodsType,
    setSpecPicUrlListSourceData,
  } = props;
  const { mutate: mutateBasicGoodsSpuDetailById, isMutating: detailIsLoading } =
    useMutation(basicGoodsSpuDetailById);
  const [goodsInfo, setGoodsInfo] = useState<CommonRecord | undefined>(
    undefined,
  );
  const [booksId, setBooksId] = useState<string>();
  const [createSource, setCreateSource] = useState<number>(1);

  const [isDraft, setIsDraft] = useState<boolean>(false);

  const [isAlreadySelectedBookInfo, setIsAlreadySelectedBookInfo] =
    useState<boolean>(false);

  const [isAlreadyBookGoods, setIsAlreadyBookGoods] = useState<boolean>(false);

  const searchParams = useTabSearchParams();

  const { isLoadingConfig, transformCustomFieldValueDTO } = useFieldCustom(
    FieldCustomBusinessType.商品,
  );

  const goodsId = searchParams.get('goodsId') ?? undefined;

  const isViewOnly = searchParams.get('isViewOnly') ?? false;

  const handleSkuInfo = useCallback(
    (item: GoodsSkuDetailVO) => {
      const {
        extensionPriceList,
        specPicUrlList,
        id,
        weight = undefined,
        standardPrice = undefined,
        lowestPrice = undefined,
        basicDistributionPrice = undefined,
        skuSupplierInfoList = [],
        ...rest
      } = item;

      const l1 = extensionPriceList?.find(
        (ext) => ext.extensionKey === 'L1',
      )?.extensionValue;

      const l2 = extensionPriceList?.find(
        (ext: { extensionKey: string }) => ext.extensionKey === 'L2',
      )?.extensionValue;

      const l3 = extensionPriceList?.find(
        (ext: { extensionKey: string }) => ext.extensionKey === 'L3',
      )?.extensionValue;

      const l4 = extensionPriceList?.find(
        (ext: { extensionKey: string }) => ext.extensionKey === 'L4',
      )?.extensionValue;

      const l5 = extensionPriceList?.find(
        (ext: { extensionKey: string }) => ext.extensionKey === 'L5',
      )?.extensionValue;

      const defaultSupplierIndex = skuSupplierInfoList.findIndex(
        (item) => item.preset,
      );
      const defaultSupplier = skuSupplierInfoList.find((item) => item.preset);
      const multiSupplierList = skuSupplierInfoList
        .filter((item) => !item.preset)
        .map(
          ({ supplierId, supplierName, ...rest }) =>
            ({
              ...rest,
              supplier: {
                value: supplierId,
                label: supplierName,
              },
            }) as SkuMultiSupplierInfo,
        );

      return {
        ...rest,
        id: type === 'add' ? undefined : id,
        key: id,
        imageUrl: specPicUrlList?.[0]?.url
          ? [
            {
              ...echoUploadImg(specPicUrlList?.[0]?.url),
              ...(specPicUrlList?.[0]?.source
                ? { source: specPicUrlList?.[0]?.source }
                : {}),
            },
          ]
          : undefined,
        l1,
        l2,
        l3,
        l4,
        l5,
        weight: weight ? Number(weight) : weight,
        standardPrice,
        lowestPrice,
        basicDistributionPrice,
        defaultSupplierIndex: defaultSupplier
          ? defaultSupplierIndex
          : undefined,
        defaultSupplier: defaultSupplier?.supplierId
          ? {
            value: defaultSupplier.supplierId,
            label: defaultSupplier.supplierName,
          }
          : undefined,
        defaultSupplierSkuNo: defaultSupplier?.supplierSkuNo,
        defaultSupplierSpuNo: defaultSupplier?.supplierSpuNo,
        defaultSupplierRemark: defaultSupplier?.supplierRemark,
        multiSupplierList,
      };
    },
    [type],
  );

  const handleGoodsInfo = useCallback(
    (data: GoodsSpuVO) => {
      const {
        booksId,
        goodsTypeId,
        goodsTypeName,
        publishDate,
        printTime,
        tagInfoList,
        skuInfoList,
        booksVolumeList,
        mainPicUrlList,
        detailPicInfoList,
        draft,
        createSource,
        categoryCode,
        categoryName,
        bookCategoryId,
        bookCategoryName,
        publisherId,
        publisherName,
        bindingId,
        bindingName,
        format,
        language,
        paperTypeId,
        paperTypeName,
        resourceId,
        resourceName,
        babyLink,
        brandInfoList,
        goodsSupplierBOList,
        customFieldValueList,
        ...rest
      } = data;
      form.setFieldValue('babyLink', babyLink);
      onSelectGoodsType(goodsTypeId);
      onAddGoodsType(goodsTypeName, goodsTypeId);
      setSpecPicUrlListSourceData(
        skuInfoList?.map((item) => handleSkuInfo(item)),
      );
      const newValue: CommonRecord = {
        publishDate: publishDate ? dayjs(publishDate) : undefined,
        printTime: printTime ? dayjs(printTime) : undefined,
        tagInfoList: tagInfoList?.map((item) => ({
          label: item.productTagName,
          value: item.productTagId,
        })),
        category:
          // 未分类 -2 不能展示
          categoryCode && categoryCode.toString() !== '-2'
            ? { label: categoryName?.split('/').at(-1), value: categoryCode }
            : undefined,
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
        skuInfoList: skuInfoList?.map((item) => handleSkuInfo(item)),
        mainPicUrlList: mainPicUrlList
          ?.filter((item) => !!item.url)
          .map((item) => echoUploadImg(item?.url ?? '')),
        detailPicInfoList: detailPicInfoList
          ?.filter((item) => !!item.url)
          .map((item) => echoUploadImg(item?.url ?? '')),
        ...rest,
        resource: resourceId
          ? { id: resourceId, name: resourceName }
          : undefined,
        brandInfoList: (
          brandInfoList as { brandId: string; brandName: string }[]
        )?.map((item: { brandId: string; brandName: string }) => ({
          label: item.brandName,
          value: item.brandId,
        })),
      };
      if (booksVolumeList?.length) {
        onVolumeTableChange(
          booksVolumeList?.map((item) => ({
            id: item.id,
            booksIsbn: item.booksIsbn,
            volumeName: item.volumeName,
            volumeNo: item.volumeNo,
          })),
        );
      }

      const customFieldValueRequestMap = transformCustomFieldValueDTO(
        customFieldValueList ?? [],
      );

      if (customFieldValueRequestMap) {
        newValue.customFieldValueRequestMap = customFieldValueRequestMap;
      }

      setGoodsInfo(newValue);
      setIsDraft(Boolean(draft));
      if (booksId) {
        setBooksId(booksId);
        setSelectedBook({
          id: data.booksId,
          isbn: data.isbn ?? '',
          name: data.bookName ?? '',
          bookState: data.bookState,
          auditReason: data.auditReason,
        });
        setIsAlreadySelectedBookInfo(true);
      }
      if (type === 'edit') {
        setIsAlreadyBookGoods(goodsTypeId === OfficialGoodsType.图书);
        setCreateSource(createSource);
      }
    },
    [
      form,
      onSelectGoodsType,
      type,
      handleSkuInfo,
      onVolumeTableChange,
      setSelectedBook,
      onAddGoodsType,
    ],
  );

  const fetchGoodsInfo = useCallback(async () => {
    if (goodsId) {
      const response = await mutateBasicGoodsSpuDetailById({ goodsId });
      if (response.success) {
        handleGoodsInfo(response?.data ?? ({} as GoodsSpuVO));
      }
    }
  }, [goodsId, handleGoodsInfo, mutateBasicGoodsSpuDetailById]);

  useEffect(() => {
    if (!isLoadingConfig) {
      void fetchGoodsInfo();
    }
    // 这里只需要依赖 isLoadingConfig 即可
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoadingConfig]);

  useEffect(() => {
    goodsInfo && form.resetFields();
  }, [form, goodsInfo]);

  return {
    booksId,
    goodsInfo,
    createSource,
    detailIsLoading,
    goodsId,
    isDraft,
    isAlreadySelectedBookInfo,
    isAlreadyBookGoods,
    isViewOnly,
  };
};
