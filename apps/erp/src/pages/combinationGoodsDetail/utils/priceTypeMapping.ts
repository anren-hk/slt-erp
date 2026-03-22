/**
 * 价格类型映射工具
 * 用于在 CalculatePriceInputBasicPrice 和 PriceTypeEnum 之间进行双向转换
 */
import { CalculatePriceInputBasicPrice } from '@slt/biz-ui';
import { PriceTypeEnum } from '../types';

/**
 * 从后端枚举值(CalculatePriceInputBasicPrice)映射到前端枚举值(PriceTypeEnum)
 * @param backendValue 后端枚举值
 * @param isDistributionType 是否为分销类型
 * @returns 对应的前端枚举值
 */
export function mapBackendToFrontend(
  backendValue: number | string | undefined,
  isDistributionType: boolean = false,
): PriceTypeEnum {
  // 如果值为空，默认返回定价
  if (backendValue === undefined || backendValue === null) {
    return PriceTypeEnum.UNIT_PRICE;
  }

  // 转换为数字类型
  const value = Number(backendValue) as CalculatePriceInputBasicPrice;

  // 根据是否为分销类型选择不同的映射逻辑
  if (isDistributionType) {
    // 分销组合商品枚举值：定价、分销价、标准售价、基础分销价
    switch (value) {
      case CalculatePriceInputBasicPrice.定价: // 6
        return PriceTypeEnum.UNIT_PRICE; // price
      case CalculatePriceInputBasicPrice.分销价: // 7
        return PriceTypeEnum.PURCHASE_PRICE; // purchasePrice (分销价)
      case CalculatePriceInputBasicPrice.标准售价: // 4
        return PriceTypeEnum.STANDARD_PRICE; // standardPrice
      case CalculatePriceInputBasicPrice.基础分销价: // 1
        return PriceTypeEnum.BASIC_DISTRIBUTION_PRICE;
      default:
        return PriceTypeEnum.UNIT_PRICE;
    }
  } else {
    // 自有组合商品选项：定价、固定成本价、标准售价、基础分销价
    switch (value) {
      case CalculatePriceInputBasicPrice.定价: // 6
        return PriceTypeEnum.UNIT_PRICE; // price
      case CalculatePriceInputBasicPrice.成本价: // 2
        return PriceTypeEnum.REFERENCE_COST; // referenceCost (固定成本价)
      case CalculatePriceInputBasicPrice.标准售价: // 4
        return PriceTypeEnum.STANDARD_PRICE; // standardPrice
      case CalculatePriceInputBasicPrice.基础分销价: // 1
        return PriceTypeEnum.BASIC_DISTRIBUTION_PRICE;
      default:
        // 默认使用定价
        return PriceTypeEnum.UNIT_PRICE;
    }
  }
}

/**
 * 从前端枚举值(PriceTypeEnum)映射到后端枚举值(CalculatePriceInputBasicPrice)
 * @param frontendValue 前端枚举值
 * @returns 对应的后端枚举值
 */
export function mapFrontendToBackend(
  frontendValue: PriceTypeEnum | undefined,
  isDistributionType: boolean = false,
): CalculatePriceInputBasicPrice {
  // 如果值为空，默认返回定价
  if (frontendValue === undefined || frontendValue === null) {
    return CalculatePriceInputBasicPrice.定价;
  }

  // 根据是否为分销类型选择不同的映射逻辑
  if (isDistributionType) {
    // 分销组合商品枚举值映射
    switch (frontendValue) {
      case PriceTypeEnum.UNIT_PRICE: // price
        return CalculatePriceInputBasicPrice.定价; // 6
      case PriceTypeEnum.PURCHASE_PRICE: // purchasePrice
        return CalculatePriceInputBasicPrice.分销价; // 7
      case PriceTypeEnum.STANDARD_PRICE: // standardPrice
        return CalculatePriceInputBasicPrice.标准售价; // 4
      case PriceTypeEnum.BASIC_DISTRIBUTION_PRICE: // basicDistributionPrice
        return CalculatePriceInputBasicPrice.基础分销价; // 1
      default:
        // 默认使用定价
        return CalculatePriceInputBasicPrice.定价;
    }
  } else {
    // 自有组合商品选项映射
    switch (frontendValue) {
      case PriceTypeEnum.UNIT_PRICE: // price
        return CalculatePriceInputBasicPrice.定价; // 6
      case PriceTypeEnum.REFERENCE_COST: // referenceCost
        return CalculatePriceInputBasicPrice.成本价; // 2
      case PriceTypeEnum.STANDARD_PRICE: // standardPrice
        return CalculatePriceInputBasicPrice.标准售价; // 4
      case PriceTypeEnum.BASIC_DISTRIBUTION_PRICE: // basicDistributionPrice
        return CalculatePriceInputBasicPrice.基础分销价; // 1
      default:
        // 默认使用定价
        return CalculatePriceInputBasicPrice.定价;
    }
  }
}
