import { net } from '@slt/net';
import { useQueries } from '@slt/net-query';
import { getPlatformCategoryAttVal } from '@slt/services';
import type { PlatformTypeEnum } from '@slt/utils';

export const useCategoryProperty = <T>(
  platformType: PlatformTypeEnum,
  categoryId: string,
  propertyIds: string[],
) => {
  const combinedQueries = useQueries({
    queries: propertyIds.map((id) => ({
      queryKey: ['platform-property', platformType, categoryId, id],
      queryFn: () =>
        net.fetch(
          getPlatformCategoryAttVal<T>({
            platformType,
            platformCategoryId: categoryId,
            attributeId: id,
          }),
        ),
      enabled: !!categoryId,
    })),
    combine: (results) => {
      const dataMap = results.reduce(
        (acc, result, index) => {
          const propertyId = propertyIds[index]; // 获取对应的 propertyId
          // 确保 propertyId 存在，然后将其和结果数据关联起来
          if (propertyId !== undefined) {
            acc[propertyId] = result.data?.data;
          }
          return acc;
        },
        {} as Record<string, T | undefined>, // 初始化一个空对象，类型为 { [key: string]: T | undefined }
      );

      return {
        data: dataMap, // 返回这个映射对象
        pending: results.some((result) => result.isPending),
      };
    },
  });

  return combinedQueries;
};
