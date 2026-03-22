import type { SelectedPlatformTypeDetail } from '@/components/biz';
import type { IOption } from '@slt/base-ui';
import type { NetQueryDataType } from '@slt/net-query';
import type {
  BasicShopSearchInputDTO,
  DepartmentListAllDTO,
} from '@slt/services';
import { createCtx, type CommonSelectEnumString } from '@slt/utils';

export interface DetailListContext {
  selectedDepartmentOptions: IOption[];
  updateDepartmentSelection: (options?: IOption[] | null) => void;
  removeSelectedDepartment: (options?: IOption[] | null) => void;
  removeSelectedDepartmentAll: () => void;
  getDepartmentOptions: (currentValue?: IOption[]) => IOption[];
  reloadDepartments: () => Promise<NetQueryDataType<DepartmentListAllDTO>>;
  shopOptions: BasicShopSearchInputDTO[];
  shopTypeList: SelectedPlatformTypeDetail[];
  selectedShopOptions: BasicShopSearchInputDTO[];
  updateShopSelection: (options?: BasicShopSearchInputDTO[] | null) => void;
  removeShopOptions: (options?: BasicShopSearchInputDTO[] | null) => void;
  removeAllShopOptions: () => void;
  getShopOptions: (
    currentValue?: BasicShopSearchInputDTO[],
  ) => BasicShopSearchInputDTO[];
  reloadShopOptions: () => Promise<NetQueryDataType<BasicShopSearchInputDTO[]>>;
  selectedGoodOptions: CommonSelectEnumString[];
  updateGoodSelection: (options?: CommonSelectEnumString[] | null) => void;
  removeGoodOptions: (options?: CommonSelectEnumString[] | null) => void;
  removeAllGoodOptions: () => void;
}

const [useDetailListContext, DetailListContextProvider] =
  createCtx<DetailListContext>();

export { useDetailListContext, DetailListContextProvider };
