export type AddOrEditModalFormData = {
  projectName: string;
  projectNo: string;
  projectCategoryId?: Array<string>;
};

export enum FinanceProjectType {
  '收入项目' = 1,
  '费用项目' = 2,
}

export const projectSelectTabsTypeMap = Object.freeze<
  Record<FinanceProjectType, string>
>({
  [FinanceProjectType['收入项目']]: '收入',
  [FinanceProjectType['费用项目']]: '支出',
});
