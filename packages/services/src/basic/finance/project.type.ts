export type BasicFinanceProjectCreateParams = {
  projectType: number;
  projectNo: string;
  projectName: string;
  projectCategoryId?: number;
};

export type BasicFinanceProjectUpdateParams = {
  id: string;
  projectNo: string;
  projectName: string;
  projectCategoryId?: number;
};

export type BasicFinanceProjectCategoryCreateParams = {
  projectCategoryName: string;
  projectCategoryType: number;
  parentId?: number;
};

export type BasicFinanceProjectCategoryUpdateParams = {
  id: number;
  projectCategoryName?: string;
  projectCategoryType?: number;
  parentId?: number;
  sortedIds?: Array<number>;
};

export type FinanceProjectQueryDTO = {
  id: string;
  createUserId?: string;
  createUserName?: string;
  hasSubaccount?: boolean;
  projectCategoryId?: string;
  projectCategoryName?: string;
  projectName?: string;
  projectNo?: string;
  projectType?: number;
  projectTypeName?: string;
};
