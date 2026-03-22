import type {
  DistributionTypeEnum,
  GoodsCombineType,
  PlatformTypeEnum,
} from '@slt/utils';
import type {
  MarketStatusEnum,
  SelectionTypeEnum,
  VisibleTypeEnum,
} from './utils/enum';

export type GoodsStoreInfoType = 'material' | 'specification';

/**平台铺货资料列表类型 */
export type GoodsStoreInfoListVO = {
  /**商品id */
  id: string;
  /**主图 */
  mainImageUrl?: string;
  /**商品编码 */
  code: string;
  /**资料名称 */
  name: string;
  /**关联商品 */
  goodsName?: string;
  /**isbn */
  isbn?: string;
  /**图书名称 */
  booksName?: string;
  /**定价 */
  pricingPrice?: number;
  /**分销商品类型 */
  distributionType: DistributionTypeEnum;
  /**商品类型, 普通商品-组合商品 */
  type: GoodsCombineType;
  /**商品id */
  goodsId: string;
  marketDownMessage: string;
  resourceName: string;
  platformLogoUrl?: string;
  shopInfoList?: ShopInfoListVO[];
  marketStatus?: MarketStatusEnum;
  supplierShippingTemplate: string;
  supplierShippingTemplateId: string;
  shippingTemplateName: string;
  shippingTemplateId: string;
  supplierConfig: SupplierConfig;
  supplierSupplyStatus: number;
};

export type PlatformInfo = {
  platformType: PlatformTypeEnum;
  platformLogoUrl: string;
};

export type ShopInfoListVO = PlatformInfo & {
  shopName: string;
};

export type ShopListList = PlatformInfo & {
  shopName?: string;
  shopNames?: string[];
  shopInfoList: string[];
};

/**可见规则 */
export type PlatformVisibleRuleListVO = {
  type?: VisibleTypeEnum;
  subType?: string;
  detail: string;
};

/**选品规则 */
export type PlatformSelectRuleListVO = Omit<
  PlatformVisibleRuleListVO,
  'type'
> & { type: SelectionTypeEnum };

/**可见规则的detail类型 */
export type DetailVO = {
  distributorInfoList: { distributorName: string; id: string }[];
  distributionLevelList: string[];
};

/**供货状态配置 */
export type SupplierConfig = {
  configScope: string;
  distributionInfo: string;
  status: number;
};

/**供货状态 */
export enum SupplierStatusEnum {
  '全部供货' = 1,
  '部分供货' = 2,
  '停止供货' = 3,
}
