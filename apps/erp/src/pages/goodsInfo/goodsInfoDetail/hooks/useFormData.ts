import type { CommonRecord } from '@slt/base-utils';
import type { DistributionPriceExtension } from '@slt/services';
import { DistributionLevel } from '@slt/utils';
import dayjs from 'dayjs';
import { useCallback } from 'react';
import type { VolumeInfo } from '../types';
import type { UploadFile } from '@slt/base-ui';
import { isEmpty, isNil } from 'lodash-es';
import type { SkuMultiSupplierInfo } from '@/components/biz';

type Props = {
  dataSource: VolumeInfo[];
  type: 'add' | 'edit' | 'view';
  specPicUrlListSourceData: CommonRecord[];
};
enum SpecImageCreationMethod {
  '主图创建' = 1,
  '手动维护' = 2,
}

export const useFormData = (props: Props) => {
  const { dataSource, type, specPicUrlListSourceData } = props;

  const handleTimeValue = useCallback((time?: string, end?: string) => {
    if (time) {
      return dayjs(time).format(`YYYY-MM` + (end ? `${end}` : ''));
    } else {
      return undefined;
    }
  }, []);

  const handleLabelInValue = useCallback(
    (
      data?: { label: string; value: string },
      key?: string,
      suffix?: {
        name?: string;
        id?: string;
      },
    ) => {
      if (data) {
        const keyName = key + (suffix?.name ?? 'Name');
        const keyId = key + (suffix?.id ?? 'Id');
        return {
          [keyName]: data.label,
          [keyId]: data.value,
        };
      } else {
        return undefined;
      }
    },
    [],
  );

  const getBooksVolumeList = useCallback(
    (isVolume?: boolean) => {
      if (isVolume) {
        return dataSource.map((item) => {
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

  const getSpecImageCreationMethod = useCallback(
    (
      type: string,
      imageUrl: { url: string }[],
      defaultImageUrl: { url: string }[],
      key: string,
    ) => {
      const originalData = specPicUrlListSourceData?.find(
        (item) => item.key === key,
      );
      const originalImageUrl = originalData?.imageUrl?.[0]?.url;
      if (type === 'add') {
        return !isEmpty(imageUrl)
          ? SpecImageCreationMethod.手动维护
          : SpecImageCreationMethod.主图创建;
      }

      if (isEmpty(imageUrl)) {
        return SpecImageCreationMethod.主图创建;
      }

      if (originalImageUrl !== imageUrl?.[0]?.url) {
        return SpecImageCreationMethod.手动维护;
      } else if (originalImageUrl === imageUrl?.[0]?.url) {
        return imageUrl?.[0]?.source;
      }
    },
    [specPicUrlListSourceData],
  );

  const handleSkuInfo = useCallback(
    (item: CommonRecord, index: number, defaultImageUrl?: UploadFile[]) => {
      const {
        l1,
        l2,
        l3,
        l4,
        l5,
        imageUrl,
        key,
        defaultSupplier,
        defaultSupplierIndex = 0,
        defaultSupplierSkuNo,
        defaultSupplierSpuNo,
        defaultSupplierRemark,
        multiSupplierList,
        ...rest
      } = item;

      const distributionPriceExtensions: DistributionPriceExtension[] = [];

      if (!isNil(l1) && l1 >= 0) {
        distributionPriceExtensions.push({
          extensionKey: DistributionLevel.L1,
          extensionValue: l1,
        });
      }

      if (!isNil(l2) && l2 >= 0) {
        distributionPriceExtensions.push({
          extensionKey: DistributionLevel.L2,
          extensionValue: l2,
        });
      }

      if (!isNil(l3) && l3 >= 0) {
        distributionPriceExtensions.push({
          extensionKey: DistributionLevel.L3,
          extensionValue: l3,
        });
      }

      if (!isNil(l4) && l4 >= 0) {
        distributionPriceExtensions.push({
          extensionKey: DistributionLevel.L4,
          extensionValue: l4,
        });
      }

      if (!isNil(l5) && l5 >= 0) {
        distributionPriceExtensions.push({
          extensionKey: DistributionLevel.L5,
          extensionValue: l5,
        });
      }

      const imageUrlList = !isEmpty(imageUrl) ? imageUrl : defaultImageUrl;

      const isExistDefaultSupplier =
        defaultSupplier?.value ||
        defaultSupplierSkuNo ||
        defaultSupplierSpuNo ||
        defaultSupplierRemark;

      const defaultSupplierInfo = isExistDefaultSupplier
        ? [
          {
            supplierId: defaultSupplier?.value,
            supplierSkuNo: defaultSupplierSkuNo,
            supplierSpuNo: defaultSupplierSpuNo,
            supplierRemark: defaultSupplierRemark,
            preset: true,
          },
        ]
        : [];

      const newMultiSupplierList = (
        (multiSupplierList ?? []) as SkuMultiSupplierInfo[]
      ).map((item) => ({
        supplierId: item.supplier?.value,
        supplierSkuNo: item.supplierSkuNo,
        supplierSpuNo: item.supplierSpuNo,
        supplierRemark: item.supplierRemark,
        preset: false,
      }));

      const list = [
        ...newMultiSupplierList.slice(0, defaultSupplierIndex),
        ...defaultSupplierInfo,
        ...newMultiSupplierList.slice(defaultSupplierIndex),
      ];

      if (!defaultSupplier?.value && list[0]) {
        // 如果存在多供应商，但是用户未设置默认值，自动设置第一个供应商为默认供应商
        list[0].preset = true;
      }

      return {
        ...rest,
        order: index,
        imageUrl: imageUrlList?.map((item: UploadFile) => ({
          url: item.url,
          source: getSpecImageCreationMethod(
            type,
            imageUrl,
            defaultImageUrl,
            key,
          ),
        })),
        distributionPriceExtensions,
        skuSupplierInfoList: list,
      };
    },
    [getSpecImageCreationMethod, type],
  );

  return {
    handleTimeValue,
    handleLabelInValue,
    getBooksVolumeList,
    handleSkuInfo,
  };
};
