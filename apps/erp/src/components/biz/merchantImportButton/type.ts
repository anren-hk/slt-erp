export enum ImportFiledEmptyEnum {
  空值过滤不更新 = 1,
  空值覆盖更新 = 2,
}

export type MerchantImportFieldEmptyFormValues = {
  filedEmpty: ImportFiledEmptyEnum;
};
