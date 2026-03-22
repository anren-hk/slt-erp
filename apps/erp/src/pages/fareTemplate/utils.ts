/** 模版类型 */
export enum TemplateTypeEnum {
  /** 平台资料 */
  Platform = 'platform',
  /** 分销商 */
  Distributor = 'distributor',
  /** 分销商及平台资料 */
  DistributorAndPlatform = 'distributorAndPlatform',
}

export const templateTypeMap = {
  [TemplateTypeEnum.Platform]: 1,
  [TemplateTypeEnum.Distributor]: 2,
  [TemplateTypeEnum.DistributorAndPlatform]: 3,
};

/** 运费方案 */
export enum TemplateSchemeEnum {
  /** 阶梯计价 */
  StepPrice = 1,
  /** 卖家包邮 */
  FreeShip = 2,
}

export const templateSchemeOptions = [
  {
    label: '阶梯计价',
    value: TemplateSchemeEnum.StepPrice,
  },
  {
    label: '卖家包邮',
    value: TemplateSchemeEnum.FreeShip,
  },
];

export const distributorLevelMap = [
  {
    label: '一级分销商',
    value: 1,
  },
  {
    label: '二级分销商',
    value: 2,
  },
  {
    label: '三级分销商',
    value: 3,
  },
  {
    label: '四级分销商',
    value: 4,
  },
  {
    label: '五级分销商',
    value: 5,
  },
];
