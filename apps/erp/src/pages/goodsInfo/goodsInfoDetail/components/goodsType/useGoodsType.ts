import type { CommonRecord } from '@slt/base-utils';
import { net } from '@slt/net';
import {
  bossGoodsSpuTypeTenantRelationQuery,
  OfficialGoodsType,
} from '@slt/services';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SelectedBookDTO } from '../../types';

export const useGoodsType = ({
  setSelectedBook,
}: {
  setSelectedBook: (value: SelectedBookDTO | undefined) => void;
}) => {
  const [goodsTypeOptions, setGoodsTypeOptions] = useState<CommonRecord[]>([]);

  const [goodsType, setGoodsType] = useState<OfficialGoodsType | ''>('');

  const isBookType = useMemo(() => {
    return goodsType === OfficialGoodsType.图书;
  }, [goodsType]);

  const isQuasiBookType = useMemo(() => {
    return goodsType === OfficialGoodsType.准图书;
  }, [goodsType]);

  const isNotBookType = useMemo(() => {
    return goodsType === OfficialGoodsType.非图书;
  }, [goodsType]);

  const selectedGoodsTypeOption = useMemo(() => {
    return goodsTypeOptions.find((item) => item.value === goodsType);
  }, [goodsTypeOptions, goodsType]);

  const onSelectGoodsType = (value: OfficialGoodsType) => {
    setSelectedBook(undefined);
    setGoodsType(value);
  };

  const fetchGoodsTypeOptions = useCallback(async () => {
    const { data, success } = await net.fetch(
      bossGoodsSpuTypeTenantRelationQuery(),
    );

    if (success) {
      setGoodsTypeOptions((prev) => {
        const isExtraList = prev.filter(
          (item) => !data?.some(({ value }) => value === item.value),
        );

        return [...(data ?? []), ...isExtraList];
      });

      setGoodsType((prev) => {
        if (prev) {
          return prev;
        }

        return (data?.[0]?.value as OfficialGoodsType) ?? '';
      });
    } else {
      setTimeout(() => {
        fetchGoodsTypeOptions();
      }, 5000);
    }
  }, []);

  /**
   * 添加商品类型
   * @description 主要是用于编辑时，避免商品类型不存在的情况
   */
  const onAddGoodsType = useCallback((key: string, value: string) => {
    setGoodsTypeOptions((prev) => {
      const isExist = prev.some((item) => item.value === value);

      if (isExist) {
        return prev;
      }

      return [...prev, { key, value }];
    });
  }, []);

  useEffect(() => {
    fetchGoodsTypeOptions();
  }, [fetchGoodsTypeOptions]);

  return {
    goodsType,
    goodsTypeOptions,
    selectedGoodsTypeOption,
    isBookType,
    isQuasiBookType,
    isNotBookType,
    setGoodsType,
    onAddGoodsType,
    onSelectGoodsType,
  };
};
