import { GoodsStoreImageType, PlatformTypeEnum } from '@slt/utils';
import { useRequest } from 'ahooks';
import { net } from '@slt/net';
import {
  basicDistributionImageResize,
  ExtraAutoCorrectImagesType,
} from '@slt/services';
import { useCallback, useEffect, useRef } from 'react';
import { isEqual } from 'lodash-es';
import {
  antdMessage,
  type NewFormInstance,
  type NewUploadFile,
} from '@slt/base-ui';
import {
  formatMultipleSpecImages,
  formatSingleSpecImages,
  generateAutoCorrectImageInfo,
  replaceCommonCorrectImages,
  replaceMultipleSpecCorrectImages,
  replaceSpecCorrectImages,
  type MultipleSpecList,
  type SingleSpecList,
} from './utils';
import { v4 as uuidv4 } from 'uuid';

const MAX_RETRY_COUNT = 3;

export type ImageInfo = {
  url: string;
  platformType: PlatformTypeEnum | ExtraAutoCorrectImagesType;
  imageType: GoodsStoreImageType;
};

export const useAutoCorrectImages = (
  form: NewFormInstance<any>,
  platformType: PlatformTypeEnum | ExtraAutoCorrectImagesType,
) => {
  const listRef = useRef<ImageInfo[]>();
  const retryCountRef = useRef(0);

  const { loading, cancel, runAsync } = useRequest(
    (data: ImageInfo[]) =>
      net.fetch(basicDistributionImageResize({ imageInfoList: data })),
    {
      manual: true,
    },
  );

  const handleAutoCorrectBefore = useCallback(() => {
    const imageList: Array<{
      imageType: GoodsStoreImageType;
      list: NewUploadFile[];
    }> = [];

    switch (platformType) {
      case ExtraAutoCorrectImagesType.通用平台资料: {
        const mainImages = form.getFieldValue('mainImage') as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.主图,
          list: mainImages,
        });

        const subImages = form.getFieldValue('subImage') as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.主图34,
          list: subImages,
        });

        const detailImages = form.getFieldValue(
          'detailImage',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.详情图,
          list: detailImages,
        });

        const specImages = (
          form.getFieldValue('specificationDetails') as Array<{
            imageUrl?: NewUploadFile[];
          }>
        )
          ?.filter((item) => item.imageUrl)
          .map((item) => item.imageUrl!)
          .flat();

        imageList.push({
          imageType: GoodsStoreImageType.规格图,
          list: specImages,
        });

        break;
      }

      case ExtraAutoCorrectImagesType.商品信息: {
        const mainImages = form.getFieldValue(
          'mainPicUrlList',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.主图,
          list: mainImages,
        });

        const detailImages = form.getFieldValue(
          'detailPicInfoList',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.详情图,
          list: detailImages,
        });

        const specImages = (
          form.getFieldValue('skuInfoList') as Array<{
            imageUrl?: NewUploadFile[];
          }>
        )
          ?.filter((item) => item.imageUrl)
          .map((item) => item.imageUrl!)
          .flat();

        imageList.push({
          imageType: GoodsStoreImageType.规格图,
          list: specImages,
        });

        break;
      }

      case ExtraAutoCorrectImagesType.图书标品: {
        const mainImages = form.getFieldValue('mainImage') as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.主图,
          list: mainImages,
        });

        const subImages = form.getFieldValue('subImage') as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.附图,
          list: subImages,
        });

        const materialImages = form.getFieldValue(
          'materialImage',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.透明素材图,
          list: materialImages,
        });

        const copyrightImages = form.getFieldValue(
          'copyrightImage',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.版权图,
          list: copyrightImages,
        });

        const detailImages = form.getFieldValue(
          'detailImage',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.详情图,
          list: detailImages,
        });

        const specImages = (
          form.getFieldValue('skuInfoList') as Array<{
            imageUrl?: NewUploadFile[];
          }>
        )
          ?.filter((item) => item.imageUrl)
          .map((item) => item.imageUrl!)
          .flat();

        imageList.push({
          imageType: GoodsStoreImageType.规格图,
          list: specImages,
        });

        break;
      }

      case ExtraAutoCorrectImagesType.组合商品: {
        const mainImages = form.getFieldValue(
          'mainPicUrlList',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.主图,
          list: mainImages,
        });

        const detailImages = form.getFieldValue(
          'detailPicInfoList',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.详情图,
          list: detailImages,
        });

        break;
      }

      case PlatformTypeEnum.淘宝:
      case PlatformTypeEnum.天猫: {
        const mainImages = form.getFieldValue('imageList') as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.主图,
          list: mainImages,
        });

        const detailImages = form.getFieldValue(
          'descriptionList',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.详情图,
          list: detailImages,
        });

        const specImages = formatMultipleSpecImages(
          form.getFieldValue('saleProp') as MultipleSpecList,
        );

        imageList.push({
          imageType: GoodsStoreImageType.规格图,
          list: specImages,
        });

        const productSpecImages = formatSingleSpecImages(
          form.getFieldValue('productSpec') as SingleSpecList,
        );

        imageList.push({
          imageType: GoodsStoreImageType.规格图,
          list: productSpecImages,
        });

        const skuImages = (form.getFieldValue('sku') ?? []) as {
          skuPicture?: NewUploadFile[];
        }[];

        imageList.push({
          imageType: GoodsStoreImageType.SKU搜索主图,
          list: skuImages.flatMap((item) => item.skuPicture || []),
        });

        break;
      }

      case PlatformTypeEnum.抖音: {
        const mainImages = form.getFieldValue('picList') as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.主图,
          list: mainImages,
        });

        const whiteImages = form.getFieldValue(
          'whiteBackGroundPicUrlList',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.白底图,
          list: whiteImages,
        });

        const detailImages = form.getFieldValue(
          'descriptionList',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.详情图,
          list: detailImages,
        });

        const specImages = formatSingleSpecImages(
          form.getFieldValue('specList') as SingleSpecList,
        );

        imageList.push({
          imageType: GoodsStoreImageType.规格图,
          list: specImages,
        });

        break;
      }

      case PlatformTypeEnum.京东: {
        const mainImages = form.getFieldValue('imageList') as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.主图,
          list: mainImages,
        });

        const detailImages = form.getFieldValue(
          'descriptionList',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.详情图,
          list: detailImages,
        });

        const specImages = formatMultipleSpecImages(
          form.getFieldValue('specList') as MultipleSpecList,
        );

        imageList.push({
          imageType: GoodsStoreImageType.规格图,
          list: specImages,
        });

        break;
      }

      case PlatformTypeEnum.拼多多: {
        const carouselImages = form.getFieldValue(
          'carouselGallery',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.轮播图,
          list: carouselImages,
        });

        const detailImages = form.getFieldValue(
          'detailGallery',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.详情图,
          list: detailImages,
        });

        const specImages = formatSingleSpecImages(
          form.getFieldValue('specList') as SingleSpecList,
        );

        imageList.push({
          imageType: GoodsStoreImageType.规格图,
          list: specImages,
        });
        break;
      }

      case PlatformTypeEnum.视频号小店: {
        const mainImages = form.getFieldValue('headImgList') as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.主图,
          list: mainImages,
        });

        const detailImages = form.getFieldValue(
          'descInfoImgList',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.详情图,
          list: detailImages,
        });

        const productQuaImages = form.getFieldValue(
          'productQuaList',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.版权图,
          list: productQuaImages,
        });

        const specImages = formatSingleSpecImages(
          form.getFieldValue('specList') as SingleSpecList,
        );

        imageList.push({
          imageType: GoodsStoreImageType.规格图,
          list: specImages,
        });
        break;
      }

      case PlatformTypeEnum.快手: {
        const mainImages = form.getFieldValue('imageUrls') as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.主图,
          list: mainImages,
        });

        const detailImages = form.getFieldValue(
          'detailImageUrls',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.详情图,
          list: detailImages,
        });

        const specImages = formatSingleSpecImages(
          form.getFieldValue('specList') as SingleSpecList,
        );

        imageList.push({
          imageType: GoodsStoreImageType.规格图,
          list: specImages,
        });
        break;
      }

      case PlatformTypeEnum.有赞: {
        const mainImages = form.getFieldValue('images') as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.主图,
          list: mainImages,
        });

        const detailImages = form.getFieldValue(
          'descImages',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.详情图,
          list: detailImages,
        });

        const specImages = formatSingleSpecImages(
          form.getFieldValue('specList') as SingleSpecList,
        );

        imageList.push({
          imageType: GoodsStoreImageType.规格图,
          list: specImages,
        });
        break;
      }

      case PlatformTypeEnum.小红书: {
        const mainImages = form.getFieldValue('images') as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.主图,
          list: mainImages,
        });

        const transparentImages = form.getFieldValue(
          'transparentImage',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.透明素材图,
          list: transparentImages,
        });

        const detailImages = form.getFieldValue(
          'imageDescriptions',
        ) as NewUploadFile[];

        imageList.push({
          imageType: GoodsStoreImageType.详情图,
          list: detailImages,
        });

        const specImages = formatSingleSpecImages(
          form.getFieldValue('specList') as SingleSpecList,
        );

        imageList.push({
          imageType: GoodsStoreImageType.规格图,
          list: specImages,
        });
        break;
      }
    }

    return generateAutoCorrectImageInfo(platformType, imageList);
  }, [form, platformType]);

  const handleAutoCorrectAfter = useCallback(
    (
      data: Map<
        GoodsStoreImageType,
        Array<{ originUrl: string; newUrlList: string[] }>
      >,
    ) => {
      switch (platformType) {
        case ExtraAutoCorrectImagesType.通用平台资料: {
          const mainImages = data.get(GoodsStoreImageType.主图);
          const subImages = data.get(GoodsStoreImageType.主图34);
          const detailImages = data.get(GoodsStoreImageType.详情图);
          const specImages = data.get(GoodsStoreImageType.规格图);

          if (mainImages?.length) {
            const originImages = form.getFieldValue(
              'mainImage',
            ) as NewUploadFile[];

            form.setFieldValue(
              'mainImage',
              replaceCommonCorrectImages(originImages, mainImages, 20),
            );
          }

          if (subImages?.length) {
            const originImages = form.getFieldValue(
              'subImage',
            ) as NewUploadFile[];

            form.setFieldValue(
              'subImage',
              replaceCommonCorrectImages(originImages, subImages, 10),
            );
          }

          if (detailImages?.length) {
            const originImages = form.getFieldValue(
              'detailImage',
            ) as NewUploadFile[];

            form.setFieldValue(
              'detailImage',
              replaceCommonCorrectImages(originImages, detailImages, 50),
            );
          }

          if (specImages?.length) {
            const originImages = form.getFieldValue(
              'specificationDetails',
            ) as Array<{
              imageUrl?: NewUploadFile[];
            }>;

            form.setFieldValue(
              'specificationDetails',
              originImages?.map((item) => ({
                ...item,
                imageUrl: replaceCommonCorrectImages(
                  item.imageUrl,
                  specImages,
                  1,
                ),
              })),
            );
          }

          break;
        }

        case ExtraAutoCorrectImagesType.商品信息: {
          const mainImages = data.get(GoodsStoreImageType.主图);
          const detailImages = data.get(GoodsStoreImageType.详情图);
          const specImages = data.get(GoodsStoreImageType.规格图);

          if (mainImages?.length) {
            const originImages = form.getFieldValue(
              'mainPicUrlList',
            ) as NewUploadFile[];

            form.setFieldValue(
              'mainPicUrlList',
              replaceCommonCorrectImages(originImages, mainImages, 20),
            );
          }

          if (detailImages?.length) {
            const originImages = form.getFieldValue(
              'detailPicInfoList',
            ) as NewUploadFile[];

            form.setFieldValue(
              'detailPicInfoList',
              replaceCommonCorrectImages(originImages, detailImages, 50),
            );
          }

          if (specImages?.length) {
            const originImages = form.getFieldValue('skuInfoList') as Array<{
              imageUrl?: NewUploadFile[];
            }>;

            form.setFieldValue(
              'skuInfoList',
              originImages?.map((item) => ({
                ...item,
                imageUrl: replaceCommonCorrectImages(
                  item.imageUrl,
                  specImages,
                  1,
                ),
              })),
            );
          }

          break;
        }

        case ExtraAutoCorrectImagesType.图书标品: {
          const mainImages = data.get(GoodsStoreImageType.主图);
          const subImages = data.get(GoodsStoreImageType.附图);
          const materialImages = data.get(GoodsStoreImageType.透明素材图);
          const copyrightImages = data.get(GoodsStoreImageType.版权图);
          const detailImages = data.get(GoodsStoreImageType.详情图);

          if (mainImages?.length) {
            const originImages = form.getFieldValue(
              'mainImage',
            ) as NewUploadFile[];

            form.setFieldValue(
              'mainImage',
              replaceCommonCorrectImages(originImages, mainImages, 1),
            );
          }

          if (subImages?.length) {
            const originImages = form.getFieldValue(
              'subImage',
            ) as NewUploadFile[];

            form.setFieldValue(
              'subImage',
              replaceCommonCorrectImages(originImages, subImages, 10),
            );
          }

          if (materialImages?.length) {
            const originImages = form.getFieldValue(
              'materialImage',
            ) as NewUploadFile[];

            form.setFieldValue(
              'materialImage',
              replaceCommonCorrectImages(originImages, materialImages, 10),
            );
          }

          if (copyrightImages?.length) {
            const originImages = form.getFieldValue(
              'copyrightImage',
            ) as NewUploadFile[];

            form.setFieldValue(
              'copyrightImage',
              replaceCommonCorrectImages(originImages, copyrightImages, 1),
            );
          }

          if (detailImages?.length) {
            const originImages = form.getFieldValue(
              'detailImage',
            ) as NewUploadFile[];

            form.setFieldValue(
              'detailImage',
              replaceCommonCorrectImages(originImages, detailImages, 50),
            );
          }

          break;
        }

        case ExtraAutoCorrectImagesType.组合商品: {
          const mainImages = data.get(GoodsStoreImageType.主图);
          const detailImages = data.get(GoodsStoreImageType.详情图);

          if (mainImages?.length) {
            const originImages = form.getFieldValue(
              'mainPicUrlList',
            ) as NewUploadFile[];

            form.setFieldValue(
              'mainPicUrlList',
              replaceCommonCorrectImages(originImages, mainImages, 20),
            );
          }

          if (detailImages?.length) {
            const originImages = form.getFieldValue(
              'detailPicInfoList',
            ) as NewUploadFile[];

            form.setFieldValue(
              'detailPicInfoList',
              replaceCommonCorrectImages(originImages, detailImages, 50),
            );
          }

          break;
        }

        case PlatformTypeEnum.淘宝:
        case PlatformTypeEnum.天猫: {
          const mainImages = data.get(GoodsStoreImageType.主图);
          const detailImages = data.get(GoodsStoreImageType.详情图);
          const specImages = data.get(GoodsStoreImageType.规格图);
          const skuImages = data.get(GoodsStoreImageType.SKU搜索主图);

          if (mainImages?.length) {
            const originImages = form.getFieldValue(
              'imageList',
            ) as NewUploadFile[];

            form.setFieldValue(
              'imageList',
              replaceCommonCorrectImages(originImages, mainImages, 50),
            );
          }

          if (detailImages?.length) {
            const originImages = form.getFieldValue(
              'descriptionList',
            ) as NewUploadFile[];

            form.setFieldValue(
              'descriptionList',
              replaceCommonCorrectImages(originImages, detailImages),
            );
          }

          if (specImages?.length) {
            const originImages = form.getFieldValue(
              'saleProp',
            ) as MultipleSpecList;

            form.setFieldValue(
              'saleProp',
              replaceMultipleSpecCorrectImages(originImages, specImages, 1),
            );

            const originProductImages = form.getFieldValue(
              'productSpec',
            ) as SingleSpecList;

            form.setFieldValue(
              'productSpec',
              replaceSpecCorrectImages(originProductImages, specImages, 1),
            );
          }

          if (skuImages?.length) {
            const originImages = form.getFieldValue('sku') as {
              skuPicture?: NewUploadFile[];
            }[];

            const newImages = originImages.map((item) => {
              return {
                ...item,
                skuPicture: replaceCommonCorrectImages(
                  item.skuPicture || [],
                  skuImages,
                  1,
                ),
              };
            });

            form.setFieldValue('sku', newImages);
          }

          break;
        }

        case PlatformTypeEnum.抖音: {
          const mainImages = data.get(GoodsStoreImageType.主图);
          const whiteImages = data.get(GoodsStoreImageType.白底图);
          const detailImages = data.get(GoodsStoreImageType.详情图);
          const specImages = data.get(GoodsStoreImageType.规格图);

          if (mainImages?.length) {
            const originImages = form.getFieldValue(
              'picList',
            ) as NewUploadFile[];

            form.setFieldValue(
              'picList',
              replaceCommonCorrectImages(originImages, mainImages, 50),
            );
          }

          if (whiteImages?.length) {
            const originImages = form.getFieldValue(
              'whiteBackGroundPicUrlList',
            ) as NewUploadFile[];

            form.setFieldValue(
              'whiteBackGroundPicUrlList',
              replaceCommonCorrectImages(originImages, whiteImages, 1),
            );
          }

          if (detailImages?.length) {
            const originImages = form.getFieldValue(
              'descriptionList',
            ) as NewUploadFile[];

            form.setFieldValue(
              'descriptionList',
              replaceCommonCorrectImages(originImages, detailImages, 50),
            );
          }

          if (specImages?.length) {
            const originImages = form.getFieldValue(
              'specList',
            ) as SingleSpecList;

            form.setFieldValue(
              'specList',
              replaceSpecCorrectImages(originImages, specImages, 1),
            );
          }

          break;
        }

        case PlatformTypeEnum.京东: {
          const mainImages = data.get(GoodsStoreImageType.主图);
          const detailImages = data.get(GoodsStoreImageType.详情图);
          const specImages = data.get(GoodsStoreImageType.规格图);

          if (mainImages?.length) {
            const originImages = form.getFieldValue(
              'imageList',
            ) as NewUploadFile[];

            form.setFieldValue(
              'imageList',
              replaceCommonCorrectImages(originImages, mainImages, 50),
            );
          }

          if (detailImages?.length) {
            const originImages = form.getFieldValue(
              'descriptionList',
            ) as NewUploadFile[];

            form.setFieldValue(
              'descriptionList',
              replaceCommonCorrectImages(originImages, detailImages, 50),
            );
          }

          if (specImages?.length) {
            const originImages = form.getFieldValue(
              'specList',
            ) as MultipleSpecList;

            form.setFieldValue(
              'specList',
              replaceMultipleSpecCorrectImages(originImages, specImages, 10),
            );
          }

          break;
        }

        case PlatformTypeEnum.拼多多: {
          const carouselImages = data.get(GoodsStoreImageType.轮播图);
          const detailImages = data.get(GoodsStoreImageType.详情图);
          const specImages = data.get(GoodsStoreImageType.规格图);

          if (carouselImages?.length) {
            const originImages = form.getFieldValue(
              'carouselGallery',
            ) as NewUploadFile[];

            form.setFieldValue(
              'carouselGallery',
              replaceCommonCorrectImages(originImages, carouselImages, 50),
            );
          }

          if (detailImages?.length) {
            const originImages = form.getFieldValue(
              'detailGallery',
            ) as NewUploadFile[];

            form.setFieldValue(
              'detailGallery',
              replaceCommonCorrectImages(originImages, detailImages, 50),
            );
          }

          if (specImages?.length) {
            const originImages = form.getFieldValue(
              'specList',
            ) as SingleSpecList;

            form.setFieldValue(
              'specList',
              replaceSpecCorrectImages(originImages, specImages, 1),
            );
          }

          break;
        }

        case PlatformTypeEnum.视频号小店: {
          const mainImages = data.get(GoodsStoreImageType.主图);
          const detailImages = data.get(GoodsStoreImageType.详情图);
          const productQuaImages = data.get(GoodsStoreImageType.版权图);
          const specImages = data.get(GoodsStoreImageType.规格图);

          if (mainImages?.length) {
            const originImages = form.getFieldValue(
              'headImgList',
            ) as NewUploadFile[];

            form.setFieldValue(
              'headImgList',
              replaceCommonCorrectImages(originImages, mainImages, 50),
            );
          }

          if (detailImages?.length) {
            const originImages = form.getFieldValue(
              'descInfoImgList',
            ) as NewUploadFile[];

            form.setFieldValue(
              'descInfoImgList',
              replaceCommonCorrectImages(originImages, detailImages, 50),
            );
          }

          if (productQuaImages?.length) {
            const originImages = form.getFieldValue(
              'productQuaList',
            ) as NewUploadFile[];

            form.setFieldValue(
              'productQuaList',
              replaceCommonCorrectImages(originImages, productQuaImages, 10),
            );
          }

          if (specImages?.length) {
            const originImages = form.getFieldValue(
              'specList',
            ) as SingleSpecList;

            form.setFieldValue(
              'specList',
              replaceSpecCorrectImages(originImages, specImages, 1),
            );
          }

          break;
        }

        case PlatformTypeEnum.快手: {
          const mainImages = data.get(GoodsStoreImageType.主图);
          const detailImages = data.get(GoodsStoreImageType.详情图);
          const specImages = data.get(GoodsStoreImageType.规格图);

          if (mainImages?.length) {
            const originImages = form.getFieldValue(
              'imageUrls',
            ) as NewUploadFile[];

            form.setFieldValue(
              'imageUrls',
              replaceCommonCorrectImages(originImages, mainImages, 50),
            );
          }

          if (detailImages?.length) {
            const originImages = form.getFieldValue(
              'detailImageUrls',
            ) as NewUploadFile[];

            form.setFieldValue(
              'detailImageUrls',
              replaceCommonCorrectImages(originImages, detailImages, 50),
            );
          }

          if (specImages?.length) {
            const originImages = form.getFieldValue(
              'specList',
            ) as SingleSpecList;

            form.setFieldValue(
              'specList',
              replaceSpecCorrectImages(originImages, specImages, 1),
            );
          }

          break;
        }

        case PlatformTypeEnum.有赞: {
          const mainImages = data.get(GoodsStoreImageType.主图);
          const detailImages = data.get(GoodsStoreImageType.详情图);
          const specImages = data.get(GoodsStoreImageType.规格图);

          if (mainImages?.length) {
            const originImages = form.getFieldValue(
              'images',
            ) as NewUploadFile[];

            form.setFieldValue(
              'images',
              replaceCommonCorrectImages(originImages, mainImages, 50),
            );
          }

          if (detailImages?.length) {
            const originImages = form.getFieldValue(
              'descImages',
            ) as NewUploadFile[];

            form.setFieldValue(
              'descImages',
              replaceCommonCorrectImages(originImages, detailImages, 50),
            );
          }

          if (specImages?.length) {
            const originImages = form.getFieldValue(
              'specList',
            ) as SingleSpecList;

            form.setFieldValue(
              'specList',
              replaceSpecCorrectImages(originImages, specImages, 1),
            );
          }

          break;
        }

        case PlatformTypeEnum.小红书: {
          const mainImages = data.get(GoodsStoreImageType.主图);
          const transparentImages = data.get(GoodsStoreImageType.透明素材图);
          const detailImages = data.get(GoodsStoreImageType.详情图);
          const specImages = data.get(GoodsStoreImageType.规格图);

          if (mainImages?.length) {
            const originImages = form.getFieldValue(
              'images',
            ) as NewUploadFile[];

            form.setFieldValue(
              'images',
              replaceCommonCorrectImages(originImages, mainImages, 50),
            );
          }

          if (transparentImages?.length) {
            const originImages = form.getFieldValue(
              'transparentImage',
            ) as NewUploadFile[];

            form.setFieldValue(
              'transparentImage',
              replaceCommonCorrectImages(originImages, transparentImages, 1),
            );
          }

          if (detailImages?.length) {
            const originImages = form.getFieldValue(
              'imageDescriptions',
            ) as NewUploadFile[];

            form.setFieldValue(
              'imageDescriptions',
              replaceCommonCorrectImages(originImages, detailImages),
            );
          }

          if (specImages?.length) {
            const originImages = form.getFieldValue(
              'specList',
            ) as SingleSpecList;

            form.setFieldValue(
              'specList',
              replaceSpecCorrectImages(originImages, specImages, 1),
            );
          }

          break;
        }
      }
    },
    [form, platformType],
  );

  const fetchImageCorrect = useCallback(
    async (data: ImageInfo[]) => {
      const { success, data: resData } = await runAsync(data);

      if (success && resData) {
        // 请求成功时重置重试计数器
        retryCountRef.current = 0;

        // 请求成功
        const imageMap = new Map<
          GoodsStoreImageType,
          Array<{ originUrl: string; newUrlList: string[] }>
        >();

        resData.forEach((item) => {
          const { imageType, originUrl, newUrlList } = item;
          const value = imageMap.get(imageType);
          const newItem = {
            originUrl,
            newUrlList,
          };

          imageMap.set(imageType, value ? [...value, newItem] : [newItem]);
        });

        handleAutoCorrectAfter(imageMap);
      } else {
        // 增加重试逻辑
        if (retryCountRef.current < MAX_RETRY_COUNT) {
          retryCountRef.current += 1;
          void fetchImageCorrect(data);
        }
      }
    },
    [handleAutoCorrectAfter, runAsync],
  );

  const handleAutoCorrectImages = useCallback(() => {
    const list = handleAutoCorrectBefore();

    // 总是更新 listRef.current，这样下次调用时就能检测到变化
    const previousList = listRef.current;
    listRef.current = list; // 这里总是更新

    const isSameData = isEqual(list, previousList);

    // 存在需要处理数据 && 和上一次数据不一致
    if (list.length && !isSameData) {
      // 取消上一次的请求
      cancel();

      void fetchImageCorrect(list);
    }
  }, [cancel, fetchImageCorrect, handleAutoCorrectBefore]);

  useEffect(() => {
    const uuid = uuidv4();

    if (loading) {
      void antdMessage.info({
        content: '当前存在不符合要求的图片，系统正在自动修正！',
        key: uuid,
        duration: 0,
      });
    }

    return () => {
      antdMessage.destroy(uuid);
    };
  }, [loading]);

  return {
    onAutoCorrectImages: handleAutoCorrectImages,
  };
};
