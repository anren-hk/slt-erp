import { useUserInfo } from '@/store/system';
import { parseJSON } from '@slt/base-utils';
import { useCallback, useEffect, useState } from 'react';

interface UseRecentlyUsedCategoriesProps {
  platformType: string | number;
}

const useRecentlyUsedCategories = ({
  platformType,
}: UseRecentlyUsedCategoriesProps) => {
  const userInfo = useUserInfo();

  const [categories, setCategories] = useState<
    Record<string, { categoryName: string; categoryId: string }[][]>
  >({});

  const saveToLocalStorage = useCallback(
    (newCategoryList: { categoryName: string; categoryId: string }[]) => {
      const key = `recentlyUsedCategories_${userInfo?.tenantId}`;
      const storedData = parseJSON<
        Record<string, { categoryName: string; categoryId: string }[][]>
      >(localStorage.getItem(key), 'object');

      const currentPlatformData = storedData[platformType as string] || [];

      const hasSameData = currentPlatformData.some((item) => {
        const newCategoryMap = new Map(
          newCategoryList.map((category) => [category.categoryId, category]),
        );
        const storedCategoryMap = new Map(
          item.map((category) => [category.categoryId, category]),
        );

        if (newCategoryMap.size !== storedCategoryMap.size) {
          return false;
        }

        for (const [key, newValue] of newCategoryMap) {
          const storedValue = storedCategoryMap.get(key);
          if (
            !storedValue ||
            newValue.categoryName !== storedValue.categoryName
          ) {
            return false;
          }
        }

        return true;
      });

      if (!hasSameData) {
        const updatedPlatformData = [
          newCategoryList,
          ...currentPlatformData,
        ].slice(0, 5);

        storedData[platformType as string] = updatedPlatformData;

        localStorage.setItem(key, JSON.stringify(storedData));
        setCategories(storedData);
      }
    },
    [platformType, userInfo?.tenantId],
  );

  useEffect(() => {
    const key = `recentlyUsedCategories_${userInfo?.tenantId}`;
    const storedData = parseJSON<
      Record<string, { categoryName: string; categoryId: string }[][]>
    >(localStorage.getItem(key), 'object');

    setCategories(storedData);
  }, [userInfo?.tenantId]);

  return { saveToLocalStorage, categories, setCategories };
};

export default useRecentlyUsedCategories;
