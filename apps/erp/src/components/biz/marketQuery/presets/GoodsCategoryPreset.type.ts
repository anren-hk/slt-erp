import type { CategorySpuQueryTreeDTO } from '@slt/services';

export type GoodsCategoryPresetProps = {
  value?: Array<CategorySpuQueryTreeDTO>;
  onChange?: (newVals: Array<CategorySpuQueryTreeDTO> | undefined) => void;
  bookCategoryData: Array<CategorySpuQueryTreeDTO> | undefined;
  selectedCategories: Array<CategorySpuQueryTreeDTO> | undefined;
};
