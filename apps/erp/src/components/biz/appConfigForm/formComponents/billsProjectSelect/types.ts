import type { SelectProps, StrOption } from '@slt/base-ui';
import type {
  StockPlatformBillCategoryDTO,
  StockPlatformBillCategoryQueryParams,
} from '@slt/services';

export type BillsProjectSelectProps = Omit<
  SelectProps,
  'value' | 'onChange' | 'mode' | 'labelInValue'
> & {
  platformParams?: StockPlatformBillCategoryQueryParams;
  value?: Array<StrOption>;
  onChange?: (
    value?: Array<StrOption>,
    options?: Array<StockPlatformBillCategoryDTO>,
  ) => void;
};

export type ModalFormValues = {
  searchKey?: string;
};
