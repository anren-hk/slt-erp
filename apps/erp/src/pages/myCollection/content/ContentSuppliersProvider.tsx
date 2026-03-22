import { createCtx } from '@slt/utils';
import type {
  BmsDistributionMallSearchVO,
  BmsMarketUserFavoriteSuppliersDTO,
  BmsMarketUserFavoriteSuppliersParams,
} from '@slt/services';

export interface CollectedSuppliersContext {
  /**供应商数据信息 */
  suppliersList: BmsMarketUserFavoriteSuppliersDTO;
  /**赋值供应商数据 */
  setSuppliersList: React.Dispatch<
    React.SetStateAction<BmsMarketUserFavoriteSuppliersDTO>
  >;
  /**收藏供应商查询表单数据 */
  suppliersFormData: BmsMarketUserFavoriteSuppliersParams;
  /**收藏供应商查询表单赋值 */
  setSuppliersFormData: React.Dispatch<
    React.SetStateAction<BmsMarketUserFavoriteSuppliersParams>
  >;
  /**内容loading */
  collectedSuppliersLoading: boolean;
  /**页码 */
  collectedSuppliersPage: number;
  /**赋值页码 */
  setCollectedSuppliersPage: React.Dispatch<React.SetStateAction<number>>;
  /**展示数量 */
  collectedSuppliersPageSize: number;
  /**赋值展示数量 */
  setCollectedSuppliersPageSize: React.Dispatch<React.SetStateAction<number>>;
  /**选择的供应商的数据 */
  selectedSuppliers: BmsDistributionMallSearchVO[];
  /**选择的供应商数据的方法 */
  setSelectedSuppliers: React.Dispatch<
    React.SetStateAction<BmsDistributionMallSearchVO[]>
  >;
}

const [useCollectedSuppliersContext, ContentSuppliersProvider] =
  createCtx<CollectedSuppliersContext>();

export { useCollectedSuppliersContext, ContentSuppliersProvider };
