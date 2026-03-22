export enum CustomFormulaRoundType {
  向上取整 = 1,
  向下取整 = 2,
  四舍五入 = 3,
}

export interface CustomFormulaItem {
  id: string;
  formulaName: string;
  content: string;
  tips: string;
  roundType: CustomFormulaRoundType;
}

export interface CustomFormulaCalculateFactorItem {
  key: string;
  value: string;
  extra?: string;
}
