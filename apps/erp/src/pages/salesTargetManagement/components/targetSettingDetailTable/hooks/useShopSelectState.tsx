import { useShopList } from '@/hooks/useShopList';
import { useQuery } from '@slt/net-query';
import {
  basicShopSearchInput,
  type BasicShopSearchInputDTO,
} from '@slt/services';
import { useState } from 'react';

export const useShopSelectState = () => {
  const { data: shopOptions, reload: reloadShopOptions } = useQuery(
    basicShopSearchInput({ enable: true }),
  );
  const { shopTypeList } = useShopList();
  const [selectedShopOptions, setSelectedShopOptions] = useState<
    BasicShopSearchInputDTO[]
  >([]);

  const updateShopSelection = (options?: BasicShopSearchInputDTO[] | null) => {
    if (!options || options.length === 0) {
      return;
    }

    setSelectedShopOptions((prev) => {
      // 合并新旧选项，去重
      const newOptions = [...prev];
      options.forEach((newOption) => {
        const index = newOptions.findIndex(
          (opt) => opt.value === newOption.value,
        );
        if (index > -1) {
          newOptions[index] = newOption;
        } else {
          newOptions.push(newOption);
        }
      });

      return newOptions;
    });
  };

  const removeShopOptions = (options?: BasicShopSearchInputDTO[] | null) => {
    if (!options || options.length === 0) {
      return;
    }

    setSelectedShopOptions((prev) => {
      const removeValues = new Set(options.map((opt) => opt.value));
      return prev.filter((opt) => !removeValues.has(opt.value));
    });
  };

  const removeAllShopOptions = () => {
    setSelectedShopOptions([]);
  };

  const getShopOptions = (
    currentValue?: BasicShopSearchInputDTO[],
  ): BasicShopSearchInputDTO[] => {
    // 获取当前选中项的value集合
    const currentValues = new Set(
      currentValue?.map((item) => item.value) || [],
    );
    // 获取已选中项的value集合
    const selectedValues = new Set(
      selectedShopOptions.map((item) => item.value),
    );

    return (
      shopOptions?.map((option) => {
        // 检查当前选项是否已被选择（排除当前值数组中的项）
        const isDisabled =
          selectedValues.has(option.value) && !currentValues.has(option.value);

        return {
          ...option,
          disabled: isDisabled,
        };
      }) ?? []
    );
  };

  return {
    shopOptions: shopOptions ?? [],
    shopTypeList,
    selectedShopOptions,
    updateShopSelection,
    getShopOptions,
    removeShopOptions,
    removeAllShopOptions,
    reloadShopOptions,
  };
};
