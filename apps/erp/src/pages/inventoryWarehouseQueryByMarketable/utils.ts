import { parseJSON } from '@slt/base-utils';
import { WarehouseTypeEnum, type CommonSelectEnumString } from '@slt/utils';

/**
 * 获取仓库类型和仓库分类的展示名称
 * @param warehouseType 仓库类型（字符串或数字）
 * @param warehouseCategoryId 仓库分类ID（编码后的JSON字符串）
 * @returns 包含 warehouseType 和 warehouseCategoryName 的对象
 */
export const getWarehouseShowName = (
  warehouseType?: string | null,
  warehouseCategoryId?: string | null,
): {
  warehouseType?: string;
  warehouseCategoryName?: string;
} => {
  const result: {
    warehouseType?: string;
    warehouseCategoryName?: string;
  } = {};

  // 获取仓库类型的展示值
  if (warehouseType) {
    const typeNum = Number(warehouseType);
    result.warehouseType = WarehouseTypeEnum[typeNum] || '';
  }

  // 获取仓库分类的展示值
  if (warehouseCategoryId) {
    const categoryData = parseJSON<CommonSelectEnumString>(
      decodeURIComponent(warehouseCategoryId),
    );
    result.warehouseCategoryName = categoryData?.label || '';
  }

  return result;
};
