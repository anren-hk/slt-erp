import type {
  FreeShipItem,
  RegionItem,
  RegionPriceItem,
} from '../tms/fare.interface';

export interface PlatformDataDTO {
  /** 模版ID */
  templateId?: number;

  /** 平台资料ID */
  platformDataId: string;

  /** 商品编码 */
  distributionCode?: string;

  /** 资料名称 */
  distributionName?: string;

  /** 资料主图 */
  spuMainImage?: string;

  /** 基础分销价（最小值）*/
  distributionPriceMin?: number;

  /** 基础分销价（最大值）*/
  distributionPriceMax?: number;

  /** 是否允许选择 */
  allow?: boolean;
  /**商品id */
  goodsId?: string;
  /** 状态 */
  status?: number;
}

export interface DistributorDataDTO {
  /** 分销商ID */
  distributorId: string;

  /** 自定义商家名称 */
  distributorName?: string;

  /** 商家编码 */
  distributorCode?: string;

  /** 分销商等级 */
  distributorLevel?: number;

  /** 供应商合作状态 1-未合作 2-待授权 3-待审核 4-已合作 */
  supplierDistributionCooperateStatus?: number;

  /** 供应商合作状态描述 */
  supplierDistributionCooperateStatusDesc?: string;

  /** 是否允许选择 */
  allow?: boolean;
}

export type AddFareTemplateParams = {
  templateName?: string;
  provinceId?: string;
  province?: string;
  cityId?: string;
  city?: string;
  templateType?: number;
  calculateMethod?: number;
  templateScheme?: number;
  platformDataIdList?: string[];
  distributorIdList?: string[];
  regionPriceList?: RegionPriceItem[];
  limitRegionList?: RegionItem[];
  freeShipList?: Array<{
    freeShipType: number;
    freeShipCondition: number;
    regionList: RegionItem[];
  }>;
};

export interface FareTemplateDetailDTO {
  id: number;
  preset: boolean;
  provinceId?: string;
  province?: string;
  cityId?: string;
  city?: string;
  templateType: number;
  templateLevel: number;
  templateName: string;
  templateScheme: number;
  calculateMethod: number;
  freeShipList?: FreeShipItem[];
  regionPriceList?: RegionPriceItem[];
  limitRegionList?: RegionItem[];
}
