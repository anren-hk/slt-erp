export interface CategoryQueryTreeDTO {
  id: string;
  key: string;
  categoryName: string;
  title: string;
  parentId: string;
  sort: number;
  lastSortTime: string;
  children: CategoryQueryTreeDTO[];
}

/** spu维度商品类型
 * 与/goods/spu/type/list/all/enable接口数据相关
 */
export enum OfficialGoodsType {
  '图书' = '1',
  '准图书' = '2',
  '非图书' = '3',
}
