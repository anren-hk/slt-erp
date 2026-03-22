export interface TMProductByNameDTO {
  categoryId: string;
  categoryName: string;
  dataSchemaValueMap: {
    title: string;
    maxSpuNum: string;
    cspuId: string;
    spuId: string;
    image: string;
    spuPublishType: 'multiple' | 'single';
    category_link: {
      id: string;
      categoryId: string;
      categoryName: string;
    }[];
    fieldList: {
      id: string;
      name: string;
      type: string;
      value: {
        value: string;
      };
    }[];
  };
}

export type CheckTMProductChooseParams = {
  platformCategoryId: string;
  toastType: 1 | 2;
  spuName: string;
  spuIds: string;
};

export interface TMProductByMerchantDTO {
  /** cspuId */
  id: string;
  spuId: string;
  name: string;
  image: string;
  barcode: string;
}
