import type { CustomFormulaRoundType } from '@slt/services';

export interface FormulaItem {
  uid: string;
  id?: string;
  label: string;
}

export interface CustomFormulaForm {
  formulaName: string;
  calculationFormula: FormulaItem[];
  roundType: CustomFormulaRoundType;
}
