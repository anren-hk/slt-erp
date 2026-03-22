import { useLocalStorage } from '@slt/base-ui';
import { useCallback } from 'react';

export const useLatestTenSearchKeywords = () => {
  const { value, setValue } = useLocalStorage<string>({
    key: `latest_ten_search_keywords`,
    type: 'string',
  });

  const reset = useCallback(() => {
    setValue('');
  }, [setValue]);

  const updateLatestSearchKeywords = useCallback(
    (keyword: string, action: 'add' | 'delete' = 'add') => {
      if (!keyword) {
        return;
      }

      // 存localStorage缓存
      const latestSearchArr = (value?.split(',') ?? []).filter((k) => !!k);
      if (action === 'add') {
        // 去重
        if (!latestSearchArr.includes(keyword)) {
          latestSearchArr.unshift(keyword);
          // 取数组前10个，存入localStorage
          setValue(latestSearchArr.slice(0, 10).join(','));
        }
      } else if (action === 'delete') {
        setValue(latestSearchArr.filter((k) => k !== keyword).join(','));
      }
    },
    [value, setValue],
  );

  const saveKeyword = useCallback(
    (keyword: string) => {
      updateLatestSearchKeywords(keyword, 'add');
    },
    [updateLatestSearchKeywords],
  );

  const deleteKeyword = useCallback(
    (keyword: string) => {
      updateLatestSearchKeywords(keyword, 'delete');
    },
    [updateLatestSearchKeywords],
  );

  return {
    latestTenSearchKeywords: (value?.split(',') ?? []).filter((k) => !!k),
    reset,
    saveKeyword,
    deleteKeyword,
  };
};
