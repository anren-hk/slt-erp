import {
  omsQuerySchemeCopy,
  omsQuerySchemeDelete,
  omsQuerySchemeListSaleAll,
  omsQuerySchemeListShareAll,
  omsQuerySchemeSaveUpdate,
  omsQuerySchemeShare,
  omsQuerySchemeShareCancel,
  omsQuerySchemeShow,
  omsQuerySchemeSort,
  omsSaleOrderSingleCount,
} from '@slt/services';
import { QuerySchemeModule } from './constants';

export const ApiConfig = {
  /**我的查询方案list */
  myQuerySchemeList: {
    [QuerySchemeModule.orderManagement]: omsQuerySchemeListSaleAll,
  },
  /**共享查询方案list */
  shareQuerySchemeList: {
    [QuerySchemeModule.orderManagement]: omsQuerySchemeListShareAll,
  },
  /**创建查询方案 */
  createQueryScheme: {
    [QuerySchemeModule.orderManagement]: omsQuerySchemeSaveUpdate,
  },
  /**复制查询方案 */
  copyQueryScheme: {
    [QuerySchemeModule.orderManagement]: omsQuerySchemeCopy,
  },
  /**删除查询方案 */
  deleteQueryScheme: {
    [QuerySchemeModule.orderManagement]: omsQuerySchemeDelete,
  },
  /**共享查询方案 */
  shareQueryScheme: {
    [QuerySchemeModule.orderManagement]: omsQuerySchemeShare,
  },
  /**取消共享查询方案 */
  unShareQueryScheme: {
    [QuerySchemeModule.orderManagement]: omsQuerySchemeShareCancel,
  },
  /**查询方案排序*/
  sortQueryScheme: {
    [QuerySchemeModule.orderManagement]: omsQuerySchemeSort,
  },
  /**查询方案显示/隐藏 */
  showQueryScheme: {
    [QuerySchemeModule.orderManagement]: omsQuerySchemeShow,
  },
  /**刷新查询方案的数量 */
  refreshQuerySchemeCount: {
    [QuerySchemeModule.orderManagement]: omsSaleOrderSingleCount,
  },
};
