interface LogisticsItem {
  userLogisticsId: number;
  userLogisticsName: string;
}

interface WarehouseItem {
  warehouseId: number;
  warehouseName: string;
}

export interface PriceItem {
  presetWeight: boolean;
  weightStart?: number;
  weightEnd?: number;
  firstWeight: number;
  firstFare: number;
  renewWeight: number;
  renewFare: number;
}

export interface RegionItem {
  province: string;
  provinceId: string;
  city?: string;
  cityId?: string;
  district?: string;
  districtId?: string;
}

export interface RegionPriceItem {
  preset: boolean;
  regionList?: RegionItem[];
  priceList?: PriceItem[];
}

export type FreeShipItem = {
  id: number;
  /** 是否启用 */
  enable: boolean;
  /** 模版id */
  templateId: number;
  /** 包邮类型 */
  freeShipType: number;
  /** 包邮条件 */
  freeShipCondition: string;
  /** 组号 */
  groupNo: string;
  /** 包邮区域 */
  regionList: RegionItem[];
};

export type AddFareCostTemplateParams = {
  templateName: string;
  calculateMethod: number;
  logisticsList: LogisticsItem[];
  warehouseList: WarehouseItem[];
  regionPriceList: RegionPriceItem[];
};

export type FareCalculateParams = {
  weight: number;
  calculateMethod: number;
  regionPriceList: RegionPriceItem[];
};

export interface FareCalculateResultDTO {
  regionPriceList: Array<{
    preset: boolean;
    priceList: Array<PriceItem & { resultAmount: string }>;
  }>;
}

export interface FareCostTemplateDetailDTO {
  id: number;
  templateName: string;
  calculateMethod: number;
  logisticsList: LogisticsItem[];
  warehouseList: WarehouseItem[];
  regionPriceList: RegionPriceItem[];
}

export type FareCostTemplateImportParams = {
  fileName?: string;
  fileUrl?: string;
  fileSize?: number;
};
