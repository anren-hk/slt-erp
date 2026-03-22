import type { UploadFile } from '@slt/base-ui';
import type { Dayjs } from 'dayjs';

export interface CategoryFormType {
  categoryList?: Array<{ value: string; label: string }>;
}

export interface FormType {
  title?: string;
  itemNum?: string;
  brandList?: Array<{
    id: string;
    shopName: string;
    brandObj: { value: string; label: string };
  }>;
  catProp?: Record<string, undefined | string | string[] | Dayjs>;
  imageList?: UploadFile[];
  descriptionList?: UploadFile[];
  selectedSales?: string[];
  specList?: Record<
    string,
    { id: string; label?: string; img?: UploadFile[] }[]
  >;
  rolloutSkuList?: {
    id: string;
    skuId?: string;
    skuName?: string;
    price?: string | number;
    quantity?: string | number;
    extPrice?: string | number;
    props?: Record<string, string>;
  }[];
  length?: string | number;
  width?: string | number;
  height?: string | number;
  weight?: string | number;
  features?: {
    [x: string]: string;
  };
}
