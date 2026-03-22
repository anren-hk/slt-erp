export interface CategorySpuQueryTreeDTO {
  key: string;
  categoryName?: string;
  title: string;
  parentId?: number;
  sort?: number;
  lastSortTime?: string;
  children?: CategorySpuQueryTreeDTO[];
}
