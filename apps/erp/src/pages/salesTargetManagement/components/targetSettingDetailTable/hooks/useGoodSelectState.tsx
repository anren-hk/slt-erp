import type { CommonSelectEnumString } from '@slt/utils';
import { useState } from 'react';

export const useGoodSelectState = () => {
  const [selectedGoodOptions, setSelectedGoodOptions] = useState<
    CommonSelectEnumString[]
  >([]);

  const updateGoodSelection = (options?: CommonSelectEnumString[] | null) => {
    setSelectedGoodOptions((prev) => {
      if (!options) {
        return [];
      }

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

  const removeGoodOptions = (options?: CommonSelectEnumString[] | null) => {
    if (!options || options.length === 0) {
      return;
    }

    setSelectedGoodOptions((prev) => {
      const removeValues = new Set(options.map((opt) => opt.value));
      return prev.filter((opt) => !removeValues.has(opt.value));
    });
  };

  const removeAllGoodOptions = () => {
    setSelectedGoodOptions([]);
  };

  return {
    selectedGoodOptions,
    updateGoodSelection,
    removeGoodOptions,
    removeAllGoodOptions,
  };
};
