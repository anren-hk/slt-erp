import { useEffect, type MutableRefObject } from 'react';
import { useQuery } from '@slt/net-query';
import { basicPlatformCategoryMappingList } from '@slt/services';
import { type NewFormInstance } from '@slt/base-ui';
import { useActions } from '@/store/system';

/**
 * 平台类目映射:如果有已建立的映射关系，在首次维护铺货资料时映射类目
 */
export const usePlatformCategory = (
  platformType: string | number,
  innerCategoryId: string | undefined,
  isInitialLoading: boolean,
  dataExist: boolean | undefined,
  form: NewFormInstance<any>,
  onValueChange?: (categoryLeafId: string) => Promise<void>,
) => {
  const { updateFormValueToLatest } = useActions();

  const { data: categoryData } = useQuery(
    basicPlatformCategoryMappingList({
      page: 1,
      pageSize: 100,
      innerCategoryId,
      platformType,
    }),
    {
      queryOptions: {
        enabled: !isInitialLoading && !dataExist && !!innerCategoryId,
      },
    },
  );

  useEffect(() => {
    if (categoryData && innerCategoryId) {
      const category = categoryData?.list.find(
        (val) => val.innerCategoryId === innerCategoryId,
      )?.outerLink;

      if (category) {
        const formattedCategories = category.map((item) => ({
          value: item.categoryId,
          label: item.categoryName,
        }));

        form.setFieldValue('categoryList', formattedCategories);
        updateFormValueToLatest?.();

        const categoryLeafId = formattedCategories?.at(-1)?.value;

        if (categoryLeafId) {
          onValueChange?.(categoryLeafId).then(() => {
            setTimeout(() => {
              updateFormValueToLatest?.();
            }, 0);
          });
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryData, form, innerCategoryId]);
};
