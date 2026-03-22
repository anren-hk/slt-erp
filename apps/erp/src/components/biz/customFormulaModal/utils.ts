import { Parser } from 'expr-eval';
import type { CustomFormulaForm, FormulaItem } from './type';
import type {
  CustomFormulaCalculateFactorItem,
  CustomFormulaItem,
} from '@slt/services';
import { v4 as uuidv4 } from 'uuid';

const parser = new Parser();

export const validateFormula = (formulaList: FormulaItem[]) => {
  /**
   * 这里拼接必须使用空格，否则会把连续的变量拼接成一个变量，导致校验失败
   */
  const formula = formulaList.map((item) => item.id ?? item.label).join(' ');

  try {
    parser.parse(formula);
  } catch {
    return false;
  }

  return true;
};

export const formatFormulaParams = (
  values: CustomFormulaForm,
  id?: string,
): Omit<CustomFormulaItem, 'id'> & { id?: string } => {
  const { formulaName, calculationFormula, roundType } = values;

  const formatContent = calculationFormula
    .map((item) => (item.id ? `{${item.id}}` : item.label))
    .join('');

  const formatTip = calculationFormula.map((item) => item.label).join('');

  return {
    id,
    formulaName,
    content: formatContent,
    tips: formatTip,
    roundType,
  };
};

const tokenize = (str: string): string[] => {
  return str.match(/([^+\-*/()]+|[+\-*/()])/g) ?? [];
};

export const formatFormulaDetail = (
  data: CustomFormulaItem,
  calculateFactors: CustomFormulaCalculateFactorItem[],
): CustomFormulaForm => {
  const { formulaName, content, roundType, tips } = data;

  const tokens = tokenize(content);
  const formatTips = tokenize(tips);

  const calculationFormula = tokens.map((item, i) => {
    if (item.startsWith('{') && item.endsWith('}')) {
      const key = item.slice(1, -1);

      const targetFactor = calculateFactors.find(
        (factor) => factor.key === key,
      );

      return {
        uid: uuidv4(),
        id: key,
        label: targetFactor?.value ?? formatTips[i],
      };
    }

    return {
      uid: uuidv4(),
      id: undefined,
      label: item,
    };
  });

  return {
    formulaName,
    roundType,
    calculationFormula,
  };
};
