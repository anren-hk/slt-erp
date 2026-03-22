/**
 * https://open.taobao.com/doc.htm?docId=119447&docType=1
 */

export interface TaobaoSchemaDTO {
  id: string;
  name: string;
  type:
    | 'INPUT'
    | 'MULTIINPUT'
    | 'SINGLECHECK'
    | 'MULTICHECK'
    | 'COMPLEX'
    | 'MULTICOMPLEX';
  rules: Array<{
    name: string;
    value: string;
    valueIntervalInclude: boolean;
    unit: string;
    dependGroup: TaobaoDependGroup;
  }>;
  fieldList?: TaobaoSchemaDTO[];
  options?: Array<{ displayName: string; value: string }>;
  value?: {
    value?: string;
  };
}

export interface TaobaoDependGroup {
  operator: 'and' | 'or';
  dependExpressList: TaobaoDependExpress[];
}

type TaobaoDependExpressSymbol =
  | 'is null'
  | '=='
  | '!='
  | '>'
  | '<'
  | '>='
  | '<='
  | 'contains'
  | 'not contains'
  | 'this field’s value in fieldOptions'
  | 'this field’s value not in fieldOptions';

export interface TaobaoDependExpress {
  fieldId: string;
  value: string;
  symbol: TaobaoDependExpressSymbol;
}
